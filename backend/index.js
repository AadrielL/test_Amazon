// backend/index.js

import express from 'express';
import axios from 'axios';
import { JSDOM } from 'jsdom';

const app = express();
const port = 3000;

// Middleware to enable Cross-Origin Resource Sharing (CORS)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Scrape endpoint for Amazon product listings
app.get('/api/scrape', async (req, res) => {
  const { keyword } = req.query;

  // Check if a keyword was provided
  if (!keyword) {
    return res.status(400).json({ error: 'A keyword is required.' });
  }

  const url = `https://www.amazon.com.br/s?k=${encodeURIComponent(keyword)}`;

  try {
    // Make an HTTP request to the Amazon search results page
    const { data } = await axios.get(url, {
      // Add a more comprehensive set of headers to mimic a real browser
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Connection': 'keep-alive'
      },
      // === ADIÇÃO DA CONFIGURAÇÃO DO PROXY ===
      // Importante: Substitua 'proxy_address' e a 'port' por um proxy válido.
      // Isso ajuda a evitar que a Amazon bloqueie sua requisição.
      proxy: {
        protocol: 'http',
        host: 'proxy_address', // Ex: '123.45.67.89'
        port: 8080             // Ex: 8080
      }
    });

    // Use JSDOM to parse the HTML content
    const dom = new JSDOM(data);
    const document = dom.window.document;

    const products = [];

    // Select all elements representing a product listing
    const productElements = document.querySelectorAll('.s-result-item[data-asin]');

    productElements.forEach(element => {
      // Skip sponsored or irrelevant items
      if (element.querySelector('.puis-label-text')) {
        return;
      }

      // Extract product details
      const title = element.querySelector('h2 a span')?.textContent?.trim() || 'N/A';
      const ratingText = element.querySelector('.a-icon-alt')?.textContent || '0 de 5 estrelas';
      const reviewsText = element.querySelector('span.a-size-base.s-underline-text')?.textContent?.trim() || '0';
      const imageElement = element.querySelector('img.s-image');
      const imageUrl = imageElement?.src || 'N/A';

      // Convert rating and review strings to numbers
      const rating = parseFloat(ratingText.split(' ')[0].replace(',', '.')) || 0;
      const reviews = parseInt(reviewsText.replace(/\D/g, '')) || 0;

      // Add the product to the list
      products.push({
        title,
        rating,
        reviews,
        imageUrl
      });
    });

    // Return the list of products as JSON
    res.json(products);
  } catch (error) {
    console.error('Error scraping Amazon data:', error);
    // You might want to log the full error to see if it's a 503 or another issue
    res.status(500).json({ error: 'Error scraping Amazon data. Please try again later.' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
});