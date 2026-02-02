var handle;

handle = {
  // ArrayBuffer转16进度字符串示例
  ab2hex: function (buffer) {
    var hexArr = Array.prototype.map.call(
      new Uint8Array(buffer),
      function (bit) {
        return ('00' + bit.toString(16)).slice(-2)
      }
    )
    return hexArr.join('');
  },

  ab2hex2: function (buffer) {
    const dataView = new DataView(buffer);
    let hexString = '';
    for (let i = 0; i < buffer.byteLength; i++) {
      const byte = dataView.getUint8(i);
      hexString += byte.toString(16).padStart(2, '0');
    }
    // console.log(hexString);
    return hexString
  },

  buf2string: function (buffer) {

    let bufferType = Object.prototype.toString.call(buffer)
    if (buffer != '[object ArrayBuffer]') {
      return
    }
    let dataView = new DataView(buffer)

    var hexStr = '';
    for (var i = 0; i < dataView.byteLength; i++) {
      var str = dataView.getUint8(i);
      var hex = (str & 0xff).toString(16);
      hex = (hex.length === 1) ? '0' + hex : hex;
      hexStr += hex;
    }
    
  return hexStr.toUpperCase();



    // var arr = Array.prototype.map.call(new Uint8Array(buffer), x => x)
    // var str = ''
    // for (var i = 0; i < arr.length; i++) {
    //   str += String.fromCharCode(arr[i])
    // }
    // return str
  },
  //字符串转十六进制 带0x
  strToHexCharCode: function (str) {
    if (str === "")
      return "";
    var hexCharCode = [];
    hexCharCode.push("0x");
    for (var i = 0; i < str.length; i++) {
      hexCharCode.push((str.charCodeAt(i)).toString(16));
    }
    return hexCharCode.join("");
  },

  //字符串转十六进制字符串
  strToHexCharStr: function (str) {
    if (str === "")
      return "";
    var hexCharCode = [];
    for (var i = 0; i < str.length; i++) {
      hexCharCode.push((str.charCodeAt(i)).toString(16));
    }
    return hexCharCode.join("");
  },
  /// 十六进制字符串转字符
  hexToString: function (hex) {
    var str = '';
    for (var i = 0; i < hex.length; i += 2) {
      var code = parseInt(hex.substr(i, 2), 16);
      str += String.fromCharCode(code);
    }
    return str;
  },
  /**
   * 字符串没有达到要求长度前面补零
   * str : 需要补0的字符串
   * len : 要求的长度
   */
  zeroPadding: function (str, len) {

    var zero = '';
    while (zero.length < len) {
      zero = zero + '0';
    }

    if (str.length < len) { //不足len位，前面补0
      let leng = len - str.length;
      str = zero.substr(0, leng) + str;
      console.log(str);
    }
    return str;
  },
  /**
   * 低位在前，高位在后
   */
  highLowPosition: function (str) {
    var value = '';
    for (var i = 0; i < str.length; i += 2) {
      value = str.substr(i, 2) + value;
    }

    return value.toUpperCase();
  }
}

module.exports = handle;