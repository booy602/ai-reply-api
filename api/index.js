const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.post('/generate', async (req, res) => {
  try {
    const { imageBase64, style } = req.body;
    const key = process.env.DEEPSEEK_KEY;

    const prompt = `You are a US dating chat assistant.
Extract text from the chat screenshot.
Generate 4 ORAL ENGLISH replies in style: ${style}.
Only output the 4 replies. No extra words.`;

    const response = await axios.post(
      'https://api.deepseek.com/v1/chat/completions',
      {
        model: 'deepseek-v4-flash',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: { url: `data:image/jpeg;base64,${imageBase64}` }
              }
            ]
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${key}`
        }
      }
    );

    res.json({
      code: 200,
      reply: response.data.choices[0].message.content
    });

  } catch (err) {
    res.json({ code: 500, msg: 'error' });
  }
});

module.exports = app;