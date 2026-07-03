# ⚔️ Infinity Engine Item Parser

<p>
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-14.0%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img alt="Tool" src="https://img.shields.io/badge/Tool-Near_Infinity-007ACC?style=for-the-badge" />
</p>

A lightweight data-mining tool built with **JavaScript** and **Node.js**.

This script extracts item data from Infinity Engine games (Baldur's Gate, Icewind Dale, Planescape: Torment). It reads binary `.itm` files and string references, converting them into a clean, structured JSON format ready for use in web applications, databases, or wikis.

## ✨ Features

- Extracts basic stats via byte offsets (price, weight, enchantment)
- Cross-references string IDs with the game's `dialog.txt` to fetch readable item names and descriptions
- Automatically decodes binary flags (e.g., whether an item is Magical or Cursed)
- Converts numeric category IDs into human-readable strings using a built-in lookup table
- Sanitizes invisible null-byte characters from ASCII strings (like image resrefs)

## 📋 Requirements

- Node.js (v14+ recommended)
- [Near Infinity](https://github.com/Argent77/NearInfinity) (Open-source Infinity Engine browser and editor used to extract the raw game data)

## 🛠️ Setup & Data Extraction

Before running the parser, you need to extract the raw data from your game installation using Near Infinity.

1. Open your game using Near Infinity.
2. **Export the Text:** Export the game's text strings as `dialog.txt`. Place this file directly into the `raw_data/` folder.
3. **Export the Items:** Mass-export all the `.itm` files you want to parse. Place these files inside the `raw_data/game_items/` folder.

Your project structure should look like this before running the script:

```text
├── constants.js
├── parser.js
├── raw_data/
│   ├── dialog.txt
│   └── game_items/
│       ├── SW1H01.ITM
│       ├── RING01.ITM
│       └── ...
└── output/
```
## 🚀 Run the script

From the repository root, run the following command:

```bash
node parser.js
```

The script will first load the text dictionary and then process the binary files. Once finished, you will find the extracted data in `output/items.json`.

## 🧩 Extending the Parser (Adding more stats)

This script is highly customizable. If you need to extract additional item properties, you can easily add them by looking up the correct byte offsets.

1. Find the specific offset and data size in the [IESDP ITM File Format Documentation](https://gibberlings3.github.io/iesdp/file_formats/ie_formats/itm_v1.htm).
2. Open `parser.js`.
3. Use the appropriate Buffer method based on the data size (e.g., 2 bytes = `readInt16LE`, 4 bytes = `readInt32LE`).

**Example: Adding "Lore to Identify" (Offset `0x0042`, 2 bytes)**
```javascript
// Add this inside the parsing loop:
const loreToIdentify = buffer.readInt16LE(0x0042);

// Then add it to the currItem object:
const currItem = {
    // ...
    loreToIdentify: loreToIdentify,
}
```
