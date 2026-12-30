"""SPY options helper: says CALL, PUT or WAIT, with entry and exit levels.

It never places trades. It also replays its own rules on past data so you can
see how they would have done. Option prices in that replay are MODEL ESTIMATES.

Setup:  pip install yfinance pandas numpy
Today:  python spy_options.py --budget 500
Exit:   python spy_options.py --holding call --signal-date 2026-12-24
Offline: python spy_options.py --csv spy.csv --vix-csv vix.csv
"""
import argparse
from math import erf, exp, log, sqrt

import numpy as np
import pandas as pd

# ---- The rules. Fixed in advance, not tuned to fit the past. ----
BREAKOUT_DAYS = 20   # close beyond the high/low of this many earlier days
TREND_DAYS = 200     # calls only above this average, puts only below it
STOP_ATR = 1.5       # exit if a close goes this many average daily ranges against you
TARGET_ATR = 3.0     # take profit at this many in your favour
MAX_HOLD = 10        # exit after this many trading days regardless
EXPIRY_DAYS = 45     # calendar days to expiration when buying
COST = {"single": 0.01, "spread": 0.03}  # assumed bid/ask loss, each way
RATE = 0.03


def norm_cdf(x):
    return 0.5 * (1 + erf(x / sqrt(2)))


def option_price(spot, strike, days, vol, call):
    """Black-Scholes estimate, per share."""
    if days <= 0:
        return max(spot - strike, 0) if call else max(strike - spot, 0)
    t = days / 365
    d1 = (log(spot / strike) + (RATE + vol * vol / 2) * t) / (vol * sqrt(t))
    d2 = d1 - vol * sqrt(t)
    value = spot * norm_cdf(d1) - strike * exp(-RATE * t) * norm_cdf(d2)
    return value if call else value - spot + strike * exp(-RATE * t)


def position_value(spot, strike, days, vol, call, width=0):
    """One option, or a debit spread when width > 0."""
    value = option_price(spot, strike, days, vol, call)
    if width:
        other = strike + width if call else strike - width
        value -= option_price(spot, other, days, vol, call)
    return value


def add_signals(df):
    df = df.copy()
    prev = df.Close.shift()
    true_range = pd.concat(
        [df.High - df.Low, (df.High - prev).abs(), (df.Low - prev).abs()], axis=1
    ).max(axis=1)
    df["atr"] = true_range.rolling(14).mean()
    df["trend"] = df.Close.rolling(TREND_DAYS).mean()
    df["top"] = df.High.rolling(BREAKOUT_DAYS).max().shift()
    df["bottom"] = df.Low.rolling(BREAKOUT_DAYS).min().shift()
    up = (df.Close > df.top) & (df.Close > df.trend)
    down = (df.Close < df.bottom) & (df.Close < df.trend)
    df["signal"] = np.select([up, down], ["CALL", "PUT"], "WAIT")
    return df


def exit_levels(row, call):
    sign = 1 if call else -1
    return row.Close - sign * STOP_ATR * row.atr, row.Close + sign * TARGET_ATR * row.atr


def exit_reason(close, stop, target, held, call):
    if (close <= stop) if call else (close >= stop):
        return "stop"
    if (close >= target) if call else (close <= target):
        return "target"
    return "time" if held >= MAX_HOLD else None


def backtest(df, kind="single", force=None):
    """Signal at a close, buy next open, exit at a close. One trade at a time.

    force="CALL" ignores the signals and always buys calls, as a comparison.
    """
    trades, i, last = [], TREND_DAYS, len(df) - 1
    while i < last:
        row = df.iloc[i]
        side = force or row.signal
        if side == "WAIT":
            i += 1
            continue
        call = side == "CALL"
        stop, target = exit_levels(row, call)
        entry = df.iloc[i + 1]
        strike = entry.Open
        width = 0.02 * strike if kind == "spread" else 0
        paid = position_value(entry.Open, strike, EXPIRY_DAYS, row.vix / 100, call, width)
        paid *= 1 + COST[kind]
        reason, j = None, i
        while reason is None and j < last:
            j += 1
            reason = exit_reason(df.Close.iloc[j], stop, target, j - i, call)
        if reason is None:
            break  # data ended with the trade still open
        days = EXPIRY_DAYS - (df.index[j] - df.index[i + 1]).days
        got = position_value(df.Close.iloc[j], strike, days, df.vix.iloc[j] / 100, call, width)
        got *= 1 - COST[kind]
        trades.append((df.index[i], side, reason, got / paid - 1))
        i = j
    return pd.DataFrame(trades, columns=["date", "side", "reason", "ret"])


def summarize(name, trades):
    if len(trades) < 2:
        print(f"  {name:<24} not enough trades")
        return None
    r = trades.ret
    t = r.mean() / (r.std() / sqrt(len(r)))
    print(f"  {name:<24}{len(r):>6}{(r > 0).mean():>8.0%}{r.mean():>+11.1%}{r.min():>+9.0%}{t:>8.1f}")
    return r.mean(), t


def report_backtest(df):
    tested = df.iloc[TREND_DAYS:]
    print(f"\nHOW THESE RULES DID, {tested.index[0]:%b %Y} to {tested.index[-1]:%b %Y} (estimated option prices)")
    print(f"  {'':<24}{'trades':>6}{'wins':>8}{'avg/trade':>11}{'worst':>9}{'t-stat':>8}")
    results = []
    for kind in ("single", "spread"):
        trades = backtest(df, kind)
        results.append(summarize(f"{kind}: all signals", trades))
        for side in ("CALL", "PUT"):
            summarize(f"{kind}: {side.lower()}s", trades[trades.side == side])
        middle = tested.index[len(tested) // 2]
        summarize(f"{kind}: first half", trades[trades.date < middle])
        summarize(f"{kind}: second half", trades[trades.date >= middle])
        summarize(f"{kind}: always calls", backtest(df, kind, force="CALL"))
    proven = [x for x in results if x and x[0] > 0 and x[1] > 2]
    if len(proven) == len(results):
        print("  VERDICT: positive in the past, on estimated prices. No promise about the future.")
    else:
        print("  VERDICT: NO PROVEN EDGE. Use this for practice, not real money.")


def report_today(df, budget):
    row = df.iloc[-1]
    print(f"\nSPY SIGNAL from the {df.index[-1]:%a %b %d, %Y} close: {row.signal}")
    print(f"  Close {row.Close:.2f} | {TREND_DAYS}-day average {row.trend:.2f} | "
          f"average daily range {row.atr:.2f} | VIX {row.vix:.1f}")
    if row.signal == "WAIT":
        top = df.High.iloc[-BREAKOUT_DAYS:].max()
        bottom = df.Low.iloc[-BREAKOUT_DAYS:].min()
        print("  No trade. For the next session:")
        print(f"    CALL needs a close above {max(top, row.trend):.2f}")
        print(f"    PUT needs a close below {min(bottom, row.trend):.2f}")
        return
    call = row.signal == "CALL"
    stop, target = exit_levels(row, call)
    strike = round(row.Close)
    vol = row.vix / 100
    print(f"  ENTER: next session's open. Strike {strike}, about {EXPIRY_DAYS} days to expiration")
    print(f"  TAKE PROFIT: SPY closes {'above' if call else 'below'} {target:.2f}")
    print(f"  STOP: SPY closes {'below' if call else 'above'} {stop:.2f}")
    print(f"  TIME LIMIT: out after {MAX_HOLD} trading days, whatever happens")
    single = 100 * position_value(row.Close, strike, EXPIRY_DAYS, vol, call)
    print(f"  Estimated cost, one {row.signal.lower()}: ${single:,.0f} "
          f"({'fits' if single <= budget else 'OVER'} your ${budget:,.0f})")
    fits = [w for w in range(1, 31)
            if 100 * position_value(row.Close, strike, EXPIRY_DAYS, vol, call, w) <= budget]
    if fits:
        w = fits[-1]
        cost = 100 * position_value(row.Close, strike, EXPIRY_DAYS, vol, call, w)
        print(f"  Largest spread that fits: buy {strike}, sell {strike + w if call else strike - w}, "
              f"about ${cost:,.0f}, max gain ${100 * w - cost:,.0f}")
    print("  These are estimates. Check your broker's real prices. You can lose all of it.")


def report_holding(df, side, signal_date):
    call = side == "call"
    past = df.loc[:signal_date]
    if past.empty or np.isnan(past.atr.iloc[-1]):
        raise SystemExit("Not enough price history before that signal date.")
    row, after = past.iloc[-1], df.loc[df.index > past.index[-1]]
    stop, target = exit_levels(row, call)
    print(f"\nYOUR {side.upper()}, signal from the {past.index[-1]:%b %d, %Y} close")
    print(f"  Stop {stop:.2f} | Target {target:.2f} | Time limit {MAX_HOLD} trading days")
    for held, (day, close) in enumerate(after.Close.items(), 1):
        reason = exit_reason(close, stop, target, held, call)
        if reason:
            print(f"  EXIT: {reason} rule was hit on {day:%b %d, %Y} (SPY closed {close:.2f})")
            return
    print(f"  HOLD: no exit rule hit after {len(after)} trading day(s)")


def read_csv(path):
    df = pd.read_csv(path, index_col=0, parse_dates=True)
    df.columns = [c.strip().title() for c in df.columns]
    return df.sort_index()


def load(args):
    if bool(args.csv) != bool(args.vix_csv):
        raise SystemExit("Use --csv and --vix-csv together.")
    if args.csv:
        prices, vix = read_csv(args.csv), read_csv(args.vix_csv).Close
    else:
        import yfinance as yf

        def get(symbol):
            d = yf.Ticker(symbol).history(period="max", auto_adjust=False)
            if d.empty:
                raise SystemExit(f"Could not download {symbol}. Try again in a few minutes.")
            d.index = d.index.tz_localize(None).normalize()
            return d

        prices, vix = get("SPY"), get("^VIX").Close
        # Today's bar is not final until the 4:00 pm New York close.
        now = pd.Timestamp.now(tz="America/New_York")
        if prices.index[-1].date() == now.date() and (now.hour, now.minute) < (16, 15):
            prices = prices.iloc[:-1]
    df = prices[["Open", "High", "Low", "Close"]].dropna()
    df["vix"] = vix.reindex(df.index).ffill()
    df = df.dropna()
    if len(df) <= TREND_DAYS + 1:
        raise SystemExit(f"Need more than {TREND_DAYS + 1} days of prices, got {len(df)}.")
    return df


def main():
    p = argparse.ArgumentParser(description="SPY options entry and exit helper", allow_abbrev=False)
    p.add_argument("--budget", type=float, default=500, help="US dollars you can spend")
    p.add_argument("--holding", choices=["call", "put"], help="check exits for a trade you hold")
    p.add_argument("--signal-date", help="date of the signal you traded, YYYY-MM-DD")
    p.add_argument("--csv", help="use a saved price file instead of downloading")
    p.add_argument("--vix-csv", help="VIX file to go with --csv")
    args, _ = p.parse_known_args()  # ignore extra arguments added by notebooks
    if args.holding and not args.signal_date:
        p.error("--holding needs --signal-date")
    df = add_signals(load(args))
    if args.holding:
        report_holding(df, args.holding, args.signal_date)
        return
    report_today(df, args.budget)
    report_backtest(df)


if __name__ == "__main__":
    main()
