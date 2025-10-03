const generateHtmlTemplate = (title, message, icon, color) => {
    return `
      <html>
        <head>
          <style>
            body {
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background-color: #f4f4f4;
              font-family: Arial, sans-serif;
            }
            .container {
              background: #fff;
              padding: 20px 30px;
              border-radius: 10px;
              text-align: center;
              box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
            }
            .icon {
              background-color: ${color};
              color: #fff;
              border-radius: 50%;
              width: 50px;
              height: 50px;
              display: flex;
              justify-content: center;
              align-items: center;
              font-size: 24px;
              margin: 0 auto 20px;
            }
            h3 {
              color: ${color};
              margin: 10px 0;
            }
            p {
              color: #666;
              font-size: 14px;
              margin: 10px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">${icon}</div>
            <h3>${title}</h3>
            <p>${message}</p>
          </div>
        </body>
      </html>
    `;
  };
  
  module.exports = {generateHtmlTemplate}