

var hex = require('/hex.js')

function findDeviceType(device) {
  for (let index = 0; index < device.advertisServiceUUIDs.length; index++) {
    const uuid = device.advertisServiceUUIDs[index];
    if (uuid === 'E7810A71-73AE-499D-8C15-FAA9AEF0C3F2') {
      return 'print'
    }

    if (uuid === '0000A0F0-0000-1000-8000-00805f9b34fb'.toUpperCase()) {
      return 'lock'
    }
    if (uuid === '0000B0F0-0000-1000-8000-00805f9b34fb'.toUpperCase()) {
      return 'lock'
    }
  }

  return 'none'
}

/// 根据最大传输值进行分包
function unpacket(value, mtu) {
  if (value.length < mtu) {
    return [value]
  } else {
    var count = value.length/mtu
    var packets = []
    for (let index = 0; index < count; index++) {
      var endInndex = (index+1) * mtu
      if (endInndex > value.length) {
        endInndex = value.length
      }
      const str = value.substring(index * mtu,endInndex);
      if (str.length > 0) {
        packets.push(str)
      }
    }
    return packets
  }
}
 /**
 * 解析蓝牙数据
 * 
 */
module.exports = {
  
  findDeviceType: findDeviceType,
  unpacket: unpacket,
  /**
   * 解析广播数据
   * agreement_version: 协议版本 1 B
   * hardware_version: 硬件版本  1 B
   * firmware_version: 固件版本  1 B
   * status: 锁状态 1 B
   * power: 电量 1 B
   * sector: 读卡扇区 1 B
   * checkBit: 校验位 1 B
   * historyIndex: 存储历史记录当前序号 2 B
   * historyBlockIndex: 存储历史记录当前块序号: 2 B
   * floor: 楼层标识 1 B
   * mac: MAC 地址  6 B
   */
  parsingMacWithBuffer: function (data) {
    // 0000 20 02 06 E3 2F 0F2200000BEEFFDCDE586A4DAA
    // 0001 20 02 0A E3 28 062200000134FFFFCD177AE5CC27
    //0000 33 01 01 F307CBF4B552
    const str = hex.buf2string(data).toUpperCase()
    console.log(str)
    const dic = {
      mode: str.substring(0,4),
      agreement_version: str.substring(4,6),
      hardware_version: str.substring(6,8),
      firmware_version: str.substring(8,10),
      data: str.substring(10,18),
      status: str.substring(10,12),
      power: str.substring(12,14),
      sector: str.substring(14,16),
      checkBit: str.substring(16,18),
      historyIndex: str.substring(18,22),
      historyBlockIndex: str.substring(22,26),
      floorBuild: str.substring(26,28),
      floor: str.substring(28,30),
      mac: str.substring(str.length - 12, str.length),
      value: str,
      testMode: false
    }
    if (dic.data1 === 'FF' && dic.data2 === 'FF' && dic.data3 === 'FF') {
      var power = parseInt(dic.data4, 16)
      if (power >= 0x37 && power <= 0x3d) {
        dic.testMode = true
      }
    }
    
    return dic;
  },

  /**
   * cmd: 指令头
   * @param {*} data 
   */
  parsingCmdHeader: function (data) {
    const str = data.toUpperCase()
    const dic = {
      data: str,
      cmd: str.substring(0,2)     
    }
    return dic
  },
  /**
   * 解析设备物理操作记录
   * @param {设备上报的数据} data 
   * cmd ：指令头 1B
   * push_cmd: 下发的指令 1B
   * cmd_id： 消息ID 3B
   * source: 数据来源 1B
   * result: 执行结果 1B
   * power: 电量 1B
   * firmware_version: 固件版本  1 B
   * time 发生时间 4B
   * mac: MAC 地址  6 B
   */
  parsingB0ReportWithHex: function (data) {
    //b1683520290000560cffffbc04ffffffffffff01
    const str = data.toUpperCase()
    const dic = {
      data: str,
      cmd: str.substring(0,2),
      push_cmd: str.substring(2,4),
      cmd_id: str.substring(4,10),
      source: str.substring(10,12),
      result: str.substring(12,14),
      power: str.substring(14,16),
      firmware_version: str.substring(16,18),
      time: str.substring(18,26),
      mac: str.substring(26,38),     
    }
    dic.time = this.parsingFrameDate(dic.time)
    /// 解析数据来源
    const dataSource = this.parsingSource(dic.source)
    /// 解析指令结果
    const resultObj = this.parsingResult(dic.result)
    dic.dataSource = dataSource
    dic.resultObj = resultObj
    return this.parsingDataEvent(dic);
  },

   /**
   * 解析设备物理操作记录
   * @param {设备上报的数据} data 
   * cmd ：指令 1B
   * time 发生时间 4B
   * cmd_id： 消息ID 3B
   * mode: 物理动作模式 1B
   * floorBuild： 楼栋标识 1B
   * floor： 楼层标识 1B
   * store： 店标识 3B
   * execute: 操作模式 1B
   * content: 内容 4B
   * result: 执行结果 1B
   */
  parsingB1ReportWithHex: function (data) {
    //b1683520290000560cffffbc04ffffffffffff01
    const str = data.toUpperCase()
    const dic = {
      data: str,
      cmd: str.substring(0,2),
      time: str.substring(2,10),
      cmd_id: str.substring(10,16),
      mode: str.substring(16,18),
      floorBuild: str.substring(18,20),
      floor: str.substring(20,22),
      store: str.substring(22,28),
      execute: str.substring(28,30),
      content: str.substring(30,38),
      result: str.substring(38,40)      
    }
    dic.time = this.parsingFrameDate(dic.time)
    /// 解析物理动作模式
    const modeStr = this.parsingMode(dic.mode)
    /// 解析指令结果
    const resultObj = this.parsingResult(dic.result)
    /// 解析操作模式
    const executeStr = this.parsingExecute(dic.execute)
    dic.modeStr = modeStr
    dic.resultObj = resultObj
    dic.executeStr = executeStr
    return this.parsingDataEvent(dic);
  },

  /**
   * 解析数据来源
   * @param {*} source 
   */
  parsingSource: function (source) {
    if (source == 'C0') { return '手机蓝牙开锁'}
    if (source == 'C1') { return '制作房卡开锁'}
    if (source == 'C2') { return '楼层卡开锁'}
    if (source == 'C3') { return '楼栋卡开锁'}
    if (source == 'C4') { return '通卡开锁'}
    if (source == 'C5') { return 'M1卡ID凭证设置'}
    if (source == 'C6') { return '身份证ID设置'}
    if (source == 'C7') { return '专属密码凭证设置'}
    if (source == 'C8') { return '二维码凭证'}
    if (source == 'C9') { return '二维码凭证开锁'}
    if (source == 'CA') { return 'RCU远程开锁'}
    return '其它'
  },

  /**
   * 解析指令结果
   * @param {*} result 
   */
  parsingResult: function (result) {
    if (result == '01') { return ['执行成功', true];}
    if (result == '02') { return ['删除一个凭证成功', true];}
    if (result == '03') { return ['删除所有凭证成功', true];}
    if (result == '04') { return ['删除凭证失败', false];}
    if (result == '05') { return ['没有找到凭证', false];}
    if (result == 'E0') { return ['门锁未激活', false];}
    if (result == 'E1') { return ['指令格式失败', false];}
    if (result == 'E2') { return ['校验位失败', false];}
    if (result == 'E3') { return ['校验密码失败', false];}
    if (result == 'E4') { return ['已反锁-开锁失败', false];}
    if (result == 'E5') { return ['指令时间过期', false];}
    if (result == 'E6') { return ['普通开锁失败-基准ID过期', false];}
    if (result == 'E7') { return ['楼层开锁失败-通卡基准ID过期', false];}
    if (result == 'E8') { return ['楼栋开锁失败-同开基准ID过期', false];}
    if (result == 'E9') { return ['楼层标识错误', false];}
    if (result == 'EA') { return ['楼栋标识错误', false];}
    if (result == 'EB') { return ['套房外门标识错误', false];}
    if (result == 'EC') { return ['套房内门标识错误', false];}
    if (result == 'ED') { return ['凭证不存在', false];}
    if (result == 'EE') { return ['CPU读卡失败', false];}
    if (result == 'EF') { return ['未配置主机MAC', false];}
    return  ['未知', false];
  },

  /**
   * 解析物理动作模式
   * @param {*} mode 
   */
  parsingMode: function (mode) {
    if (mode == '01') { return '外开门'}
    if (mode == '02') { return '内开门'}
    if (mode == '03') { return '钥匙开门'}
    if (mode == '04') { return '关门成功'}
    if (mode == '05') { return '反锁开启'}
    if (mode == '06') { return '反锁关闭'}
    if (mode == '07') { return '斜舌出'}
    if (mode == '08') { return '斜舌进去'}
    if (mode == '09') { return '低于40%电量报警'}
    if (mode == '0A') { return '低于20%电量报警'}
    if (mode == '0B') { return '假锁预警'}
    if (mode == '0C') { return '离合暂时关闭电机'}
    if (mode == '0D') { return '离合自动关闭电机'}
    if (mode == '0E') { return '离合电机开启'}
    if (mode == 'FF') { return '代表非物理动作'}
    return '未知'
  },
  /**
   * 解析操作模式
   * @param {*} execute 
   */
  parsingExecute: function (execute) {
    if (execute == '10') { return '客户卡刷卡'}
    if (execute == '11') { return '其他卡刷卡'}
    if (execute == '12') { return '楼层卡刷卡'}
    if (execute == '13') { return '楼栋卡刷卡'}
    if (execute == '14') { return '身份证刷卡'}
    if (execute == '15') { return '蓝牙开锁'}
    if (execute == '16') { return '密码按键开锁'}
    if (execute == '17') { return '扫码开锁'}
    if (execute == '18') { return '干接点开锁'}
    if (execute == 'FF') { return '代表物理动作'}
    return '未知'
  },
  /**
   * 时间格式化
   * @param {*} hexTime 
   */
  parsingFrameDate: function (hexTime) {
    const intTime = parseInt(hexTime, 16);
    return this.formatTimestamp(intTime)
  },
  /// 解析当前数据的处理事件
  parsingDataEvent: function (obj) {
    if (obj.cmd === "B1") {
      if (obj.execute === "15" && obj.resultObj[1] === true) {
        /// 锁开启
        obj.event = "open"
      } else if (obj.execute === "FF" && obj.mode === "0C") {
        /// 锁关闭
        obj.event = "close"
      } else if (obj.mode === "01") {
        /// 外开门
        obj.event = "close"
      } else if (obj.mode === "04" && obj.execute === "FF") {
        /// 关门成功
        obj.event = "close"
      } else if (obj.execute === '11' && obj.resultObj[1] === false) {
        /// 其他卡刷卡失败
        obj.event = "failedCard"
      } else if (obj.execute === '10' && obj.resultObj[1] === false) {
        /// 客户卡刷卡失败
        obj.event = "failedCard"
      } else {
        /// 其它
        obj.event = "other"
      }
    } else if (obj.cmd === "B0") {
      /// 小程序下发指令的应答
      if (obj.source === "C5" && obj.resultObj[1] === true) {
        /// 设置M1凭证成功
        obj.event = "M1"
      } else if (obj.source === "C6" && obj.resultObj[1] === true) {
        /// 设置身份证凭证成功
        obj.event = "ID"
      } else if (obj.source === "C7" && obj.resultObj[1] === true) {
        /// 设置密码凭证成功
        obj.event = "password"
      } else if (obj.source === "00" && obj.result === "02") {
        /// 删除一个凭证成功
        obj.event = "deleteCard"
      } else if (obj.source === "00" && obj.result === "04") {
        /// 删除一个凭证失败
        obj.event = "deleteCardFailed"
      } else {
        /// 其它
        obj.event = "other"
      }

    } else {
      /// 其它
      obj.event = "other"
    }

    return obj
  },

  formatTimestamp:function(timestamp, format = 'YYYY-MM-DD HH:mm:ss') {
    const date = new Date(timestamp * 1000)
    const pad = n => n.toString().padStart(2, '0');
    return format
      .replace('YYYY', date.getFullYear())
      .replace('MM', pad(date.getMonth() + 1))
      .replace('DD', pad(date.getDate()))
      .replace('HH', pad(date.getHours()))
      .replace('mm', pad(date.getMinutes()))
      .replace('ss', pad(date.getSeconds()));
  }
}