import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import axios from 'axios';
import * as cheerio from 'cheerio';
import Razorpay from 'razorpay';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Razorpay setup
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

// Scraping Engine
app.post('/api/scrape', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const $ = cheerio.load(data);
    let product: any = { sourceUrl: url };

    if (url.includes('amazon')) {
      product.title = $('#productTitle').text().trim();
      product.description = $('#feature-bullets').text().trim();
      const priceText = $('.a-price-whole').first().text().replace(/[^0-9]/g, '');
      product.price = parseInt(priceText) || 0;
      product.images = [];
      $('#altImages img').each((_, el) => {
        const src = $(el).attr('src');
        if (src && src.includes('SS40')) {
          product.images.push(src.replace('SS40', 'SL1500'));
        }
      });
      product.reviews = [];
      $('.review-text-content').each((_, el) => {
        product.reviews.push({
          author: 'Verified Customer',
          rating: 5,
          comment: $(el).text().trim(),
        });
      });
    } else if (url.includes('flipkart')) {
      product.title = $('.B_NuCI').text().trim();
      product.description = $('._1mX1R7').text().trim();
      const priceText = $('._30jeq3._16Jk6d').text().replace(/[^0-9]/g, '');
      product.price = parseInt(priceText) || 0;
      product.images = [];
      $('img._396cs4').each((_, el) => {
        const src = $(el).attr('src');
        if (src) product.images.push(src);
      });
      product.reviews = [];
      $('._2-N8zT').each((_, el) => {
        product.reviews.push({
          author: 'Flipkart User',
          rating: 4,
          comment: $(el).text().trim(),
        });
      });
    } else {
      // Generic fallback
      product.title = $('title').text().trim();
      product.description = $('meta[name="description"]').attr('content') || '';
      product.price = 0;
      product.images = [];
      product.reviews = [];
    }

    res.json(product);
  } catch (error: any) {
    console.error('Scraping error:', error.message);
    res.status(500).json({ error: 'Failed to scrape product' });
  }
});

// Razorpay Order Creation
app.post('/api/create-razorpay-order', async (req, res) => {
  const { amount } = req.body;
  try {
    const order = await razorpay.orders.create({
      amount: amount * 100, // amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
