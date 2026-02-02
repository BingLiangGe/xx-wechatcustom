
var Hex = require('/hex');

module.exports = {

  /**
   * 对时指令 A0
   * @param { 蓝牙MAC } mac 
   * @param {反锁是否可开标识} tag 
   * @param {指令ID} ack 
   */
  checkTime: function (mac, tag, ack) {
    const timestamp = Math.floor(Date.now() / 1000);
    return this.customTime(mac,tag,ack,timestamp)
  },

  /**
   * 自定义对时指令 A0
   * @param { 蓝牙MAC } mac 
   * @param {反锁是否可开标识} tag 
   * @param {指令ID} ack 
   */
  customTime: function (mac, tag, ack, timestamp) {
    // timestamp = 1688993072
    // 获取本地存储的秘钥
    let secret = wx.getStorageSync(mac)
    if (secret.length == 0) {return} 
    let utc = timestamp.toString(16)
    var utcHex = parseInt(timestamp/60).toString(16);
    // 补零操作
    let time = Hex.zeroPadding(utcHex, 8)
    console.log(time)
    let tiumeSecret = this.generateTimeSecret(time,mac,secret,tag);
    let ackHex = Hex.zeroPadding(ack.toString(16), 8)
    let value = "A0" + ackHex + utc + tiumeSecret
    // B9000001D55CB7ECCEC429E88F2ADE
    console.log('开始CRC -->' + value)
    const sum = this.crc(value.toLowerCase())
    return value + sum
  },
  /**
   * A1 更新Key
   * @param {蓝牙MAC } mac 
   * @param {反锁可开标识} tag
   * @param {指令ID} ack 
   * @param {新的Key} newSecret 
   */
  updateKey: function (mac,tag,ack, newSecret) {
    let secret = wx.getStorageSync(mac)
    if (secret.length == 0) {return}
    let s = new Date().getTime();
    console.log(new Date().toLocaleString() + ': 当前毫秒： ' + s);
    const timestamp = Math.round(s / 1000);
    console.log(new Date().toLocaleString() + ': 当前时间s：' + timestamp);
    console.log(new Date().toLocaleString() + ': 除以60：' + timestamp/60);
    console.log(new Date().toLocaleString() + ': 除以60取整：' + parseInt(timestamp/60));
    var utcHex = parseInt(timestamp/60).toString(16);
    // 补零操作
    let time = Hex.zeroPadding(utcHex, 8);
    let tiumeSecret = this.generateTimeSecret(time,mac,secret,tag);
    let ackHex = Hex.zeroPadding(ack.toString(16), 8)
    console.log('指令ID ' + ackHex)
    let value = ackHex + newSecret + tiumeSecret
    // CRC 校验求和
    console.log(new Date().toLocaleString() + ': 开始CRC -->' + value)
    const sum = this.crc(value.toLowerCase())
    return value + sum
  },

   /**
    * 开锁指令 A2
    * @param {蓝牙MAC } mac 
    * @param {模式} mode 
    * @param {反锁是否可开标识} tag 
    * @param {指令ID} ack 
    */
  openLock : function (mac, mode, tag, ack) {
    let secret = wx.getStorageSync(mac)
    if (secret.length == 0) {return}
    console.log(new Date().toLocaleString() + ': mac：' + mac);
    console.log(new Date().toLocaleString() + ': mode：' + mode)
    console.log(new Date().toLocaleString() + ': 反锁标识：' + tag)
    console.log(new Date().toLocaleString() + ': ack：' + ack)
    let s = new Date().getTime()
    console.log(new Date().toLocaleString() + ': 当前毫秒： ' + s)
    const timestamp = Math.floor(s / 1000);
    console.log(new Date().toLocaleString() + ': 当前时间s：' + timestamp)
    console.log(new Date().toLocaleString() + ': 除以60：' + timestamp/60)
    console.log(new Date().toLocaleString() + ': 除以60取整：' + parseInt(timestamp/60))
    var utcHex = parseInt(timestamp/60).toString(16);
    // 补零操作
    let time = Hex.zeroPadding(utcHex, 8)
    console.log(new Date().toLocaleString() + ' : 时间参数：' + time)
    let tiumeSecret = this.generateTimeSecret(time,mac,secret,tag);
    let ackHex = Hex.zeroPadding(ack.toString(16), 8)
    let value = "A2" + ackHex + mode + tiumeSecret
    // CRC 校验求和
    console.log(new Date().toLocaleString() + ': 开始CRC -->' + value)
    const sum = this.crc(value.toLowerCase())
    return value + sum

  },

  /**
   * 生成时间秘钥
   * @param {Hex 时间} time 
   * @param {蓝牙MAC} mac 
   * @param {秘钥} secret 
   * @param {反锁是否可开标识} tag 
   */
  generateTimeSecret : function (time,mac, secret, tag) {
    let str = time + tag + mac + secret; 
    let md5 = this.md5(str);
    console.log(new Date().toLocaleString() + ': MD5:' + md5)
    const hmacs = [];
    for (let i = 0; i < md5.length; i++) {
      hmacs.push(md5.charCodeAt(i));
    }
    console.log(new Date().toLocaleString() + '：' + hmacs)
    // let tems = [48,55,50,55,51,48,66,70,48,69,48,56,48,55,53,50,48,70,56,55,55,55,65,51,48,66,65,65,51,49,56,54];
    return this.cipher(hmacs)
  },

  /**
   * 生成密码
   * @param {MD5 转成ASCII 数组} hmac 
   */
  cipher : function (hmac) {
    ///将第一个数据与0x3f进行按位与运算得出偏移量
    var offset = hmac[0] & 0x3f;
    offset = offset % (hmac.length - 5);
    let bin_code =   ((hmac[offset] & 0x7f) << 24) | (hmac[offset+1] & 0xff) << 16 | (hmac[offset+2] & 0xff) << 8 | (hmac[offset+3] & 0xff)
    /// 将得到的bin_code 除以 10的6次方取余
    let result = bin_code % (10 ** 6)
    console.log(new Date().toLocaleString() + '：密码：-> ' + result)
    /// 密码是三个字节，不足三个字节则前面补零
    return Hex.zeroPadding(result.toString(16), 6) 
  },

  /**
   * CRC校验
   * MD5 转成ASCII 数组 ，再进行求和
   * @param {需要校验和的数据} value 
   */
  crc: function (value) {
    let md5 = this.md5(value);
    var sum = 0
    var intArrs = [] 
    for (let i = 0; i < md5.length; i++) {
      let num =  md5.charCodeAt(i)
      intArrs.push(num);
      sum += num
    }
    console.log(new Date().toLocaleString() + '：求和数据：->' + intArrs)
    console.log(new Date().toLocaleString() + '：和：' + sum)
    let remainder = sum % 168
    let rem = remainder.toString(16).toUpperCase()
    let bb = Hex.zeroPadding(rem, 2)
    console.log(new Date().toLocaleString() + " :"+ bb)

    return bb
  },
}