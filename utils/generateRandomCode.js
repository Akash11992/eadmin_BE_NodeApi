function generateRandomString() {
    const numbers = '0123456789';
    const alphabets = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let randomString = '';
    for (let i = 0; i < 2; i++) {
        randomString += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    for (let i = 0; i < 2; i++) {
        randomString += alphabets.charAt(Math.floor(Math.random() * alphabets.length));
    }
    return randomString;
  }

    module.exports = generateRandomString;