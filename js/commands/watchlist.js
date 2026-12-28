import { Command } from "../core/Command.js";
import { formatTable } from "../core/Formatter.js";

export default new Command()
  .command("watchlist")
  .desc("Show watchlist as a table")
  .attach(async () => {
    // Works with fetch() too:
    // const res = await fetch("https://api.example.com/quotes");
    // const data = await res.json();
    const data = [
      { symbol: "TCS", price: "₹4,120", change: "+1.2%" },
      { symbol: "INFY", price: "₹1,890", change: "-0.4%" }
    ];
    return formatTable(data);
  });