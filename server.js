const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const { JSDOM } = require('jsdom');

const app = express();
const port = 3000;
const indexPath = path.join(__dirname, 'inde.html');

app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(indexPath);
});

// Create the admin folder if it doesn't exist
const adminFolderPath = path.join(__dirname, 'admin');
(async () => {
    try {
        await fs.mkdir(adminFolderPath);
    } catch (error) {
        if (error.code !== 'EEXIST') {
            console.error("Error creating admin directory:", error);
        }
    }
})();

app.use('/admin', express.static(adminFolderPath));


// Serve the admin panel
app.get('/admin', (req, res) => {
    res.sendFile(path.join(adminFolderPath, 'index.html'));
});

// API to get current content
app.get('/api/content', async (req, res) => {
    try {
        const html = await fs.readFile(indexPath, 'utf-8');
        const dom = new JSDOM(html);
        const { document } = dom.window;

        const content = {
            'page-title': document.querySelector('title').textContent,
            'hero-h1': document.querySelector('#hero-h1')?.innerHTML,
            'hero-p': document.querySelector('#hero-p')?.innerHTML,
            'hero-image': document.querySelector('#hero-image')?.src,
            'spec-h2': document.querySelector('#spec-h2')?.innerHTML,
            'spec-p': document.querySelector('#spec-p')?.innerHTML,
            'pres-h2': document.querySelector('#pres-h2')?.innerHTML,
            'pres-p': document.querySelector('#pres-p')?.innerHTML,
        };
        res.json(content);
    } catch (error) {
        console.error('Error reading index.html for content:', error);
        res.status(500).send('Error loading content.');
    }
});

// API to save content
app.post('/api/save', async (req, res) => {
    try {
        const { content } = req.body;

        const html = await fs.readFile(indexPath, 'utf-8');
        const dom = new JSDOM(html);
        const { document } = dom.window;

        // Update elements
        document.querySelector('title').textContent = content['page-title'];
        const h1 = document.querySelector('#hero-h1');
        if(h1) h1.innerHTML = content['hero-h1'];

        const p = document.querySelector('#hero-p');
        if(p) p.innerHTML = content['hero-p'];
        
        const cta = document.querySelector('#hero-cta');
        if(cta) cta.innerHTML = content['hero-cta'];

        const specH2 = document.querySelector('#spec-h2');
        if(specH2) specH2.innerHTML = content['spec-h2'];

        const specP = document.querySelector('#spec-p');
        if(specP) specP.innerHTML = content['spec-p'];

        const presH2 = document.querySelector('#pres-h2');
        if(presH2) presH2.innerHTML = content['pres-h2'];

        const presP = document.querySelector('#pres-p');
        if(presP) presP.innerHTML = content['pres-p'];

        const img = document.querySelector('#hero-image');
        if (img && content['hero-image']) {
            // Handle base64 image upload
            if (content['hero-image'].startsWith('data:image')) {
                const base64Data = content['hero-image'].replace(/^data:image\/[a-z]+;base64,/, "");
                const imageName = `sobre-${Date.now()}.jpg`;
                const imagePath = path.join(__dirname, 'assets', imageName);
                await fs.writeFile(imagePath, base64Data, 'base64');
                img.src = `assets/${imageName}`;
            } else { // It's just a path
                img.src = content['hero-image'];
            }
        }

        const newHtml = dom.serialize();
        await fs.writeFile(indexPath, newHtml, 'utf-8');

        res.json({ success: true, message: 'Content saved!' });

    } catch (error) {
        console.error('Error saving content:', error);
        res.status(500).send('Error saving content.');
    }
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
    console.log(`Admin panel available at http://localhost:${port}/admin`);
});
