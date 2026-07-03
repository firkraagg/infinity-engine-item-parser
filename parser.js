const map = new Map();
let currNum;
let currText;

const readline = require("readline");
const fs = require("node:fs");
const file = readline.createInterface({
    input: fs.createReadStream('raw_data/dialog.txt'),
    //output: process.stdout,
    terminal: false
})

// Reading the file line by line and creating dictionary
file.on("line", (line) => {
    const cleanLine = line.trim();
    if (/^\d+:$/.test(cleanLine)) {
        if (currNum !== undefined) {
            map.set(currNum, currText);
        }

        currNum = cleanLine.replace(':', '');
        currText = "";
    } else {
        currText += line + '\n';
    }
})

// Saving the last record to the dictionary
file.on("close", () => {
    if (currNum !== undefined) {
        map.set(currNum, currText);
        console.log(`Done! Dictionary has ${map.size} characters.`);
    }
})



