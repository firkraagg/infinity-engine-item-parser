const map = new Map();
const finalItems = [];
const { itemCategories } = require('./constants.js');

let currNum;
let currText;

const readline = require("readline");
const fs = require("node:fs");
const file = readline.createInterface({
    input: fs.createReadStream('raw_data/dialog.txt'),
    terminal: false
})

// Phase 1: Read the main text file line by line to build the text dictionary
file.on("line", (line) => {
    const cleanLine = line.trim();
    if (/^\d+:$/.test(cleanLine)) {
        if (currNum !== undefined) {
            map.set(Number(currNum), currText.trim());
        }

        currNum = cleanLine.replace(':', '');
        currText = "";
    } else {
        currText += line + '\n';
    }
})

// Phase 2: Once the dictionary is fully loaded, process the binary .ITM files
file.on("close", () => {
    // Save the very last record from the text file
    if (currNum !== undefined) {
        map.set(Number(currNum), currText.trim());
    }

    console.log(`Dictionary loaded successfully. Number of entries: ${map.size}`);
    console.log('Starting to process items...');

    const itemNames = fs.readdirSync('raw_data/game_items/');
    for (const item of itemNames) {
        if (!item.toUpperCase().endsWith('.ITM')) continue;

        const buffer = fs.readFileSync(`raw_data/game_items/${item}`)

        const nameId = buffer.readInt32LE(0x000c);
        const itemName = map.get(nameId);
        const descriptionId = buffer.readInt32LE(0x0054);
        const description = map.get(descriptionId);
        const categoryId = buffer.readInt16LE(0x001c);
        const category = itemCategories[categoryId] || 'Unknown';
        const price = buffer.readUInt32LE(0x0034);
        const weight = buffer.readUInt32LE(0x004c);
        const enchantment = buffer.readUInt32LE(0x0060);

        const flags = buffer.readUInt32LE(0x0018);
        const isCursed = (flags & (1 << 4)) !== 0;
        const isMagical = (flags & (1 << 6)) !== 0;

        const rawIcon = buffer.toString('ascii', 0x003a, 0x003a + 8);
        const icon = rawIcon.replace(/\0/g, '').trim();
        const rawDescriptionImage = buffer.toString('ascii', 0x0058, 0x0058 + 8);
        const descriptionImage = rawDescriptionImage.replace(/\0/g, '').trim();

        const currItem = {
            id: item.toUpperCase().replace('.ITM', ''),
            itemName: itemName,
            category: category,
            price: price,
            weight: weight,
            enchantment: enchantment,
            isMagical: isMagical,
            isCursed: isCursed,
            icon: icon,
            descriptionImage: descriptionImage,
            description: description,
        }

        finalItems.push(currItem);
    }

    // Phase 3: Export the complete array of items as a formatted JSON file
    const jsonOutput = JSON.stringify(finalItems, null, 2);
    fs.writeFileSync('output/items.json', jsonOutput);

    console.log(`Done! Successfully extracted and saved ${finalItems.length} items.`);
})
