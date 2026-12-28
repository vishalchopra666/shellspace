const [name = "there", city = "India"] = args;

console.log(`Hello, ${name} from ${city}!`);
console.log("Total args:", args.length);

return { greeting: `Hi ${name}`, cwd: ctx.fs.cwd };
