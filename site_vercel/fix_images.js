
const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, 'images');
const files = fs.readdirSync(imagesDir, { encoding: 'buffer' });

files.forEach(fileBuf => {
  const fileName = fileBuf.toString('utf8');
  // Check if it starts with Sin_t and has corrupted chars (├¡ = bytes E2 94 9C C2 A1 in UTF-8)
  if (fileName.startsWith('Sin_t')) {
    const fileBytes = Buffer.from(fileName, 'utf8');
    // Look for the corrupted sequence E2 94 9C C2 A1 (├¡) which should be C3 AD (í)
    let newBytes = [];
    let i = 0;
    let changed = false;
    while (i < fileBytes.length) {
      if (fileBytes[i] === 0xE2 && fileBytes[i+1] === 0x94 && fileBytes[i+2] === 0x9C &&
          fileBytes[i+3] === 0xC2 && fileBytes[i+4] === 0xA1) {
        // Replace ├¡ with í (C3 AD)
        newBytes.push(0xC3, 0xAD);
        i += 5;
        changed = true;
      } else {
        newBytes.push(fileBytes[i]);
        i++;
      }
    }
    
    if (changed) {
      const newFileName = Buffer.from(newBytes).toString('utf8');
      const oldPath = path.join(imagesDir, fileName);
      const newPath = path.join(imagesDir, newFileName);
      
      // Copy with correct name
      fs.copyFileSync(oldPath, newPath);
      console.log(`Copiado: "${fileName}" -> "${newFileName}"`);
    }
  }
});

console.log('Feito!');
