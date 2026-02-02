
 /// buffer 转十六进制字符串
 function hexString (buffer) {
  const dataView = new DataView(buffer);
  let hexString = '';
  for (let i = 0; i < buffer.byteLength; i++) {
    const byte = dataView.getUint8(i);
    hexString += byte.toString(16).padStart(2, '0');
  }
  return hexString
}

/**
   * 字符串没有达到要求长度后面补零
   * str : 需要补0的字符串
   * len : 要求的长度
   */
  function zeroPadding (str, len) {

    var zero = '';
    while (zero.length < len) {
      zero = zero + '0';
    }

    if (str.length < len) { //不足len位，前面补0
      let leng = len - str.length;
      str = str + zero.substr(0, leng);
      console.log(str);
    }
    return str;
  }

  /// 将十六进制字符串转成 Uint8Array
  function hexStringToUint8Array(hexString) {
    // 去除可能的空格或前缀
    var hex = hexString.replace(/\s/g, '');
  
    // 检查字符串长度是否为偶数
    if (hex.length % 2 !== 0) {
      throw new Error('十六进制字符串长度必须为偶数');
    }
    // 创建 Uint8Array
    const length = hex.length / 2;
    const uint8Array = new Uint8Array(length);
    // 将每两个字符转换为一个字节
    for (let i = 0; i < length; i++) {
      const byteHex = hex.substr(i * 2, 2);
      uint8Array[i] = parseInt(byteHex, 16);
    }
  
    return uint8Array;
  }

  function uint8ArrayRemoveLast(array) {
    // 创建一个新的 Uint8Array，长度为原数组长度减一
    let newArray = new Uint8Array(array.length - 1);

    // 将原数组的内容复制到新数组中，排除最后一个元素
    newArray.set(originalArray.subarray(0, array.length - 1));
    return newArray
  }

  /// 构建写入指令
  function buildWriteData(sector, blockIndex, value) {
    /// 在微信小程序，块的范围是 0 ~ 59 对应的是扇区0~15 的多有块
    var start = sector * 4
    var block = parseInt(blockIndex) + start
    var com = [0xA0, block];
    /// 对数据进行补全
    var blockString = zeroPadding(value,32).toUpperCase()
    /// 将十六进制字符串转成 Uint8Array
    let blockArr = hexStringToUint8Array(blockString)
    var comBuffer = new Uint8Array([...com,...blockArr]).buffer
    return comBuffer
  }

   // 构建验证扇区的指令
   function buildSectorCommand(sector) {
    // MIFARE Classic读取块指令格式
    const block = sector * 4; // 每个扇区有4个块
    const command = [0x60, block]; // 0x30是读取块的指令
    return command;
  }
  // Uint8Array 解码为字符串
  function utf8ArrayToString(bytes) {
    let str = '';
    let i = 0;
    while (i < bytes.length) {
        let byte1 = bytes[i++];
        if (byte1 < 0x80) {
            str += String.fromCharCode(byte1);
        } else if (byte1 >= 0xC0 && byte1 < 0xE0) {
            let byte2 = bytes[i++];
            str += String.fromCharCode(((byte1 & 0x1F) << 6) | (byte2 & 0x3F))

        } else if (byte1 >= 0xE0 && byte1 < 0xF0) {
            let byte2 = bytes[i++];
            let byte3 = bytes[i++];
            str += String.fromCharCode(((byte1 & 0x0F) << 12) | ((byte2 & 0x3F) << 6) | (byte3 & 0x3F))
        } else if (byte1 >= 0xF0 && byte1 < 0xF8) {
            let byte2 = bytes[i++];
            let byte3 = bytes[i++];
            let byte4 = bytes[i++];
            let codepoint = ((byte1 & 0x07) << 18) | ((byte2 & 0x3F) << 12) | ((byte3 & 0x3F) << 6) | (byte4 & 0x3F)
            // 处理超出 BMP 的字符
            if (codepoint > 0xFFFF) {
                codepoint -= 0x10000;
                str += String.fromCharCode((codepoint >>> 10) + 0xD800, (codepoint & 0x3FF) + 0xDC00)
            } else {
                str += String.fromCharCode(codepoint);
            }
        }
    }
    return str;
}

/// 字符串实现 UTF-8 编码
function stringToUtf8Array(str) {
  let utf8 = [];
  for (let i = 0; i < str.length; i++) {
      let charcode = str.charCodeAt(i);
      if (charcode < 0x80) utf8.push(charcode);
      else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6), 0x80 | (charcode & 0x3f))
      } else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12), 0x80 | ((charcode >> 6) & 0x3f), 0x80 | (charcode & 0x3f))
      } else {
          i++;
          charcode = 0x10000 + (((charcode & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
          utf8.push(
              0xf0 | (charcode >> 18),
              0x80 | ((charcode >> 12) & 0x3f),
              0x80 | ((charcode >> 6) & 0x3f),
              0x80 | (charcode & 0x3f)
          );
      }
  }
  return new Uint8Array(utf8);
}

module.exports = {
  hexString : hexString,
  zeroPadding: zeroPadding,
  hexStringToUint8Array: hexStringToUint8Array,
  uint8ArrayRemoveLast : uint8ArrayRemoveLast,
  buildWriteData : buildWriteData,
  buildSectorCommand : buildSectorCommand,
  utf8ArrayToString: utf8ArrayToString,
  stringToUtf8Array: stringToUtf8Array
}