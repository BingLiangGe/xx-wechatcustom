

const CryptoJS = require('crypto-js');  //MD5加密库
//解密方法


function HexMD5(bytes) {
  const wordArray = CryptoJS.lib.WordArray.create(bytes);
  var md5 = CryptoJS.MD5(wordArray).toString().toUpperCase();
  return md5;
}
module.exports = {
  HexMD5,
}

/**
 * word: D7526F780166AA5555AA
 * 结果: enSnesC1NJNZjLz06ED59g==
 */
