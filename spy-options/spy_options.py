"""SPY trend helper: says CALL or WAIT, when to exit, and whether shares did better.

It never places trades. Option prices are ESTIMATES based on the VIX.

The rule: if SPY closes above its 200-day average, buy an at-the-money call with
about 90 days left, sell it 21 trading days later, then check again. Otherwise wait.
It is the only one of 11 ideas tested on 1991-2008 that also held up on 2009-2026,
and it still did worse than holding the same exposure in shares. No put rule held up.

Setup:   pip install yfinance pandas numpy
Today:   python spy_options.py --budget 500
Exit:    python spy_options.py --holding --signal-date 2026-12-24
Offline: python spy_options.py --csv spy.csv --vix-csv vix.csv
"""
import argparse
from math import erf, exp, log, sqrt

import numpy as np
import pandas as pd

TREND_DAYS = 200
HOLD_DAYS = 21       # trading days
EXPIRY_DAYS = 90     # calendar days to expiration when buying
VOL_TO_VIX = 0.85    # real SPY quotes, Nov 2026: about 0.82 at the money
SKEW = 0.85          # volatility falls about 0.85 points per 1% higher strike
COST = 0.01          # assumed bid/ask loss, each way
RATE = 0.02


def norm_cdf(x):
    return 0.5 * (1 + erf(x / sqrt(2)))


def call_value(spot, strike, days, vix):
    """Estimated price and delta of a call, per share."""
    if days <= 0:
        return max(spot - strike, 0), float(spot > strike)
    base = vix / 100 * VOL_TO_VIX
    vol = max(base - SKEW * (strike / spot - 1), base * 0.6)
    t = days / 365
    d1 = (log(spot / strike) + (RATE + vol * vol / 2) * t) / (vol * sqrt(t))
    price = spot * norm_cdf(d1) - strike * exp(-RATE * t) * norm_cdf(d1 - vol * sqrt(t))
    return price, norm_cdf(d1)


def backtest(df, always=False):
    """Signal at a close, buy next open, sell at a close. One trade at a time."""
    trades, i = [], TREND_DAYS
    while i + HOLD_DAYS < len(df):
        if not always and not df.Close.iloc[i] > df.trend.iloc[i]:
            i += 1
            continue
        j = i + HOLD_DAYS
        start, end = df.Open.iloc[i + 1], df.Close.iloc[j]
        paid, delta = call_value(start, start, EXPIRY_DAYS, df.vix.iloc[i])
        left = EXPIRY_DAYS - (df.index[j] - df.index[i + 1]).days
        got, _ = call_value(end, start, left, df.vix.iloc[j])
        option = got * (1 - COST) / (paid * (1 + COST)) - 1
        shares = delta * (end - start) / paid  # same exposure, same dollars at stake
        trades.append((df.index[i], option, shares))
        i = j
    return pd.DataFrame(trades, columns=["date", "option", "shares"])


def t_stat(r):
    return r.mean() / (r.std() / sqrt(len(r))) if len(r) > 2 and r.std() > 0 else 0.0


def show(name, r):
    if len(r):
        print(f"  {name:<30}{len(r):>6}{(r > 0).mean():>7.0%}{r.mean():>+11.1%}{r.min():>+8.0%}{t_stat(r):>8.1f}")


def report_backtest(df):
    trades = backtest(df)
    if len(trades) < 20:
        print("\nNot enough history to test the rule.")
        return
    first, last = df.index[TREND_DAYS], df.index[-1]
    print(f"\nHOW THE RULE DID, {first:%b %Y} to {last:%b %Y} (estimated option prices)")
    print(f"  {'':<30}{'trades':>6}{'wins':>7}{'avg/trade':>11}{'worst':>8}{'t-stat':>8}")
    middle = df.index[(TREND_DAYS + len(df)) // 2]
    halves = trades.option[trades.date < middle], trades.option[trades.date >= middle]
    show("Trend calls", trades.option)
    show("  first half", halves[0])
    show("  second half", halves[1])
    show("Calls all the time", backtest(df, always=True).option)
    show("Shares with same exposure", trades.shares)
    print("  Shares are measured against the option's price, so both rows are the same bet in dollars.")
    print("  Those shares cost far more to buy, and in a crash can lose more dollars than the option.")
    if min(h.mean() for h in halves) <= 0 or t_stat(trades.option) < 2:
        print("  VERDICT: NO PROVEN EDGE. Practice only.")
    elif trades.option.mean() <= trades.shares.mean():
        print("  VERDICT: it made money because the market rose, but SHARES DID BETTER than the options.")
    else:
        print("  VERDICT: positive in the past, on estimated prices. No promise about the future.")


def report_today(df, budget):
    row = df.iloc[-1]
    call = row.Close > row.trend
    print(f"\nSPY from the {df.index[-1]:%a %b %d, %Y} close: {'CALL' if call else 'WAIT'}")
    print(f"  Close {row.Close:.2f} | {TREND_DAYS}-day average {row.trend:.2f} | VIX {row.vix:.1f}")
    if not call:
        print(f"  No trade. The rule needs a close above about {row.trend:.2f}.")
        return
    strike = round(row.Close)
    cost = 100 * call_value(row.Close, strike, EXPIRY_DAYS, row.vix)[0]
    print(f"  ENTER: next session's open. Call, strike {strike}, about {EXPIRY_DAYS} days to expiration")
    print(f"  EXIT: at the close {HOLD_DAYS} trading days after this signal, win or lose")
    print(f"  Estimated cost: ${cost:,.0f} for one contract, and you can lose all of it")
    if cost > budget:
        print(f"  DOES NOT FIT your ${budget:,.0f}. Skip it. Don't swap in a cheaper, shorter call:")
        print("  that is a different trade, and this test says nothing good about it.")


def report_holding(df, signal_date):
    past = df.loc[:signal_date]
    if past.empty:
        raise SystemExit("No prices on or before that signal date.")
    held = len(df) - len(past)
    print(f"\nYOUR CALL, signal from the {past.index[-1]:%b %d, %Y} close")
    if held >= HOLD_DAYS:
        due = df.index[len(past) - 1 + HOLD_DAYS]
        print(f"  EXIT: the {HOLD_DAYS}-day hold ended {due:%b %d, %Y}")
    else:
        print(f"  HOLD: day {held} of {HOLD_DAYS}. SPY is {df.Close.iloc[-1] / past.Close.iloc[-1] - 1:+.1%} since the signal")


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
    df = prices[["Open", "Close"]].dropna()
    df["vix"] = vix.reindex(df.index).ffill()
    df = df.dropna()
    if len(df) <= TREND_DAYS:
        raise SystemExit(f"Need more than {TREND_DAYS} days of prices, got {len(df)}.")
    df["trend"] = df.Close.rolling(TREND_DAYS).mean()
    return df


def main():
    p = argparse.ArgumentParser(description="SPY trend helper", allow_abbrev=False)
    p.add_argument("--budget", type=float, default=500, help="US dollars you can spend")
    p.add_argument("--holding", action="store_true", help="check the exit for a call you hold")
    p.add_argument("--signal-date", help="date of the signal you traded, YYYY-MM-DD")
    p.add_argument("--csv", help="use a saved price file instead of downloading")
    p.add_argument("--vix-csv", help="VIX file to go with --csv")
    args, _ = p.parse_known_args()  # ignore extra arguments added by notebooks
    if args.holding and not args.signal_date:
        p.error("--holding needs --signal-date")
    df = load(args)
    if args.holding:
        report_holding(df, args.signal_date)
        return
    report_today(df, args.budget)
    report_backtest(df)


if __name__ == "__main__":
    main()
