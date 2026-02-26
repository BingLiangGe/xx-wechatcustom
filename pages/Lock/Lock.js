// pages/Lock/Lock.js
// var BlueTooth = require('../../utils/BlueTooth/blueTooth.js');
// var Const = require('../../utils/config/Const.js');

var hex = require('../../utils/BlueTooth/hex')
var Net = require('../../utils/config/network');

const app = getApp()
var windWidth = wx.getSystemInfoSync().windowWidth;
Page({

  /**
   * 页面的初始数据
   */
  data: {
    order: {},
    screenWidth: 300,
    safeHeight: 300,
    //0: 不支持密码和二维码  1： 密码， 2：二维码
    keyType: 0,
    // qrcodeContent:'6688997',
    device: null,
    /// 0 : 连接中 ，1：连接失败， 2：门锁关闭， 3： 门锁开启
    connectState: 0,
    /// 密码信息
    passwordInfo: {
      password: ''
    },
    /// 二维码内容
    qrcodeContent: '',
    linkTimer: null,
    /// 电量信息
    powerInfo: {
      value: 0,
      icon: '/images/ic_power_20.png'
    },
    deviceId:'',
    device: {},
    currentPage: 0,
    espdeviceId: '0000A0F0-0000-1000-8000-00805f9b34fb',
    serviceId:"0000A0F0-0000-1000-8000-00805f9b34fb",
    writecharacteristicId:"",
    _discoveryStarted:false,
    isfundble:false,//匹配到对应的设配
    canWrite:false,
    selectedDeviceVersion:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    var deviceId=wx.getStorageSync('deviceId')
    const device=wx.getStorageSync('device')

    console.log(deviceId)
    const height = app.getSafeHeight()
    this.setData({
      screenWidth: windWidth,
      safeHeight: height,
      deviceId: deviceId,
      device:device
    })
    var order = wx.getStorageSync('selectedOrder')
    this.setData({
      order: order
    })

    this.openBluetoothAdapter()

    var powerInfo = {
      value: 0,
      icon: '/images/ic_power_20.png'
    }
    this.setData({
      powerInfo: powerInfo
    })

    //默认是第一个页面（蓝牙开锁）
    this.setData({
      currentPage: 0
      
    })
    //keyType: 1

    

    
    
  },

  selectPage(version){

    var self = this;

    //01 不带键盘
    //02 支持密码开门
    //03 支持反扫码开门        
    //A1 不带密码开门        
    //A2 支持密码开门        
    //10 支持身份证刷卡
    
    if(version ==='01'){

    }

    if(version ==='02' || version ==='A2'){
      //获取离线密码
      this.getOrderPassword()
      this.timer = setTimeout(() => {
        console.log('5 秒到了，执行任务');
  
        var status=self.data.connectState;
        if(status!=2){
           // 这里写你要执行的逻辑
          this.setData({
            connectState: 1,
            currentPage: 1,
            keyType: 1 //这里要根据硬件版本来
          })
        }
  
        // 执行完立刻销毁（其实 setTimeout 本身就是一次性的）
        this.clearTimer();
      }, 7000);
    }

    

    
    


  },


  clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    var self = this;

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this.clearTimer();

    wx.closeBLEConnection({
      deviceId: this.data.device.deviceId,
      success: function (res) {

      },
    })

    // wx.closeBLEConnection({ deviceId })
    wx.stopBluetoothDevicesDiscovery()
    wx.closeBluetoothAdapter()

    wx.offBLEConnectionStateChange();
    wx.offBLECharacteristicValueChange();

  },

  onNavBack() {
    // console.log("回")
  },

  /**
   * 复制密码
   */
  copyPassword() {
    wx.setClipboardData({
      data: this.data.passwordInfo.password,
    })
  },

  /**
   * 重新搜索设备
   */
  onTapReLinkLock() {
    this.setData({
      connectState: 0
    })
    this.startScan()
  },
  /**
   * 点击开锁
   */
  onTapOpenLock() {
    
    this.setData ({
      connectState: 3
    })
    wx.showLoading({
      title: '正在请求指令...',
    })

    this.lockCommand('A4');


    var self = this;
    // 设置定时器，1000毫秒后执行
    var timerId = setTimeout(function() {
      // 定时器结束时执行的代码
      console.log('定时器结束');

      self.setData ({
        connectState: 2
      })

      // 可以在这里销毁定时器，虽然通常不需要，因为setTimeout会自动处理
      clearTimeout(timerId); // 这里是可选的，因为setTimeout会自动清理自己
  }, 7000);
  },

  /**
   * 密码设置
   */
  passwordSet() {
    wx.setStorageSync('device', this.data.device)
    wx.navigateTo({
      url: '/pages/subPage/passwordSet/passwordSet',
    })
  },

  /**
   * 卡证绑定
   */
  cardBind() {
    wx.setStorageSync('device', this.data.device)
    wx.navigateTo({
      url: '/pages/subPage/cardBind/cardBind',
    })
  },

  /**
   * 蓝牙指引页面
   */
  bleguidePage() {
    wx.navigateTo({
      url: '/pages/subPage/bleGuide/bleGuide',
    })

    //this.lockCommand("A0")


  },

  

  /// 扫描设备
  startScan: function () {

  },

  /// 连接设备
  connectDevice: function (device) {
    console.log(device)
    //停止蓝牙扫描
    wx.stopBluetoothDevicesDiscovery();
    var self = this;
    // wx.showLoading({
    //   title: '正在连接',
    // })
    


    // const param1 = {
    //   lockMAC: this.data.device.deviceId.replace(/:/g, "")
    // }
    // Net.requestP("credential/getCredentialNum", param1, false, function (result) {
    //   console.log('credentialNum', result)
    // })

    const deviceId = device.deviceId

    console.log('开始连接--------------------------------------------------')
    wx.createBLEConnection({
      deviceId,
      success: (res) => {        
        self.getBLEDeviceServices(deviceId)

        //self.lockCommand("A0")
        // self.lockCommand("A4")
        console.log('--------------------------------------------------连接成功')

        setTimeout(() => {
          self.lockCommand("A0")//对时
        }, 500)

        self.setData({
          connectState: 2,
          device: device
        })
      },
      fail: (res) => {
      console.log('连接失败', res);
      }
    })


  },

  /**
   * ***************************** 解析设备数据状态 *************************
   */
  processingDevice(device) {
    /// 电量显示
    console.log('电量显示', device);
    let hardware = device.substring(6, 8)
    let powerLevel = (parseInt(device.substring(0, 4), 16) >= 0xFFF0 && parseInt(device.substring(0, 4), 16) <= 0XFFFF) ? parseInt(device.substring(16, 18), 16) : parseInt(device.substring(12, 14), 16)
    //this.processingPower(device.powerLevel)
    /// 设备类型： 是支持二维码还是支持密码，或者都不支持
    //this.processingHardware(device.hardwareVersion)
    this.processingPower(powerLevel)
    /// 设备类型： 是支持二维码还是支持密码，或者都不支持
    this.processingHardware(hardware)


  },

  /**
   *  根据硬件版本处理密码还是验证码
   * @param {*} hardware 硬件版本号
   */
  processingHardware(hardware) {
    if (hardware === '02') {
      this.setData({
        keyType: 1
      })
      /// 获取订单密码
      this.getOrderPassword()
    } else if (hardware === '03') {
      this.setData({
        keyType: 2
      })
      /// 获取订单二维码凭证
      this.getOrderPasswordQrcode()
    } else {
      this.setData({
        keyType: 0
      })
    }
  },
  /**
   * 处理电量
   * @param {*} power 
   */
  processingPower(power) {
    // var power = parseInt(powerHex, 16)
    var powerInfo = {
      value: 0,
      icon: '/images/ic_power_20.png'
    }
    powerInfo.value = power
    if (power <= 20) {
      powerInfo.icon = '/images/ic_power_20.png'
    } else if (power <= 40) {
      powerInfo.icon = '/images/ic_power_40.png'
    } else if (power <= 60) {
      powerInfo.icon = '/images/ic_power_60.png'
    } else if (power <= 80) {
      powerInfo.icon = '/images/ic_power_80.png'
    } else if (power <= 100) {
      powerInfo.icon = '/images/ic_power_100.png'
    }
    this.setData({
      powerInfo: powerInfo
    })
  },

  /**
   *  获取订单密码
   */
  getOrderPassword() {
    var self = this
    const deviceMac=wx.getStorageSync('device')
    const storeId=wx.getStorageSync('storeId')
    var phone=wx.getStorageSync('phone')


    var param = {
      phone: phone,
      code:"pwd",
      macValue:deviceMac,
      storeId:storeId,
      
    }

    Net.requestP("/api/lock/cmd", param, false, function (result) {
      console.log('api/lock/cmd', result)
      wx.hideLoading()
      
      self.setData({
        passwordInfo:result.data
      })

    })

  },

  /**
   *  获取订单二维码
   */
  getOrderPasswordQrcode() {
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId
    }
    Net.requestP("room/live/order/qrcode", param, true, function (result) {
      console.log("二维码")
      // console.log(result)
      self.setData({
        qrcodeContent: result
      })
    })
  },


  /**
   * ********************************* 门锁相关的蓝牙指令 **************************
   */
  /**
   * 6.1.蓝牙门锁广播上报
   */
  /**
   * 
   * {"storeId": 100000000001, "deviceId": "CFE5AF5275C0", "broadcast": "0000200206E32F0F2200000BEEFFDCDE586A4DAA"}
   */
  reportBroadcast(broadcast) {
    var self = this

    const lock=wx.getStorageSync('device')
    const param = {
      storeId: lock.storeId,
      //deviceUuid: lock.uuid,
      //broadcast: broadcast

      deviceId: lock.deviceMac,
      content: broadcast
    }
    console.log("上报广播数据")
    Net.requestP("broadcast/add", param, false, function (result) {
      // console.log("结果")
      // console.log(result)
      //self.processingDevice(result)
    })

    self.processingDevice(broadcast)

  },

   isJSON(str) {
    try {
      JSON.parse(str);
      return true;
    } catch (error) {
      return false;
    }
  },
  /**
   * 6.2.蓝牙门锁操作上报
   * B1680F9AA30004F4FFFFFFBC04FF150000031501
   */
  reportCommand(content) {
    var self = this

    const param = {
      storeId: wx.getStorageSync('deviceId'),
      storeId: wx.getStorageSync('storeId'),
      deviceMac:wx.getStorageSync('device'),
      content: content
    }
    console.log("上报门锁数据")
    Net.requestPReply("doorlocklog/reply", param, false, function (result) {
      // console.log("结果")
      // console.log(result)
    })
  },

  
  /**
   * 6.3.蓝牙指令请求
   * @param {*} code : 
   * 对时指令： A0
   * 开锁指令：A102
   */
  lockCommand(code) {
    var self = this
    const deviceMac=wx.getStorageSync('device')
    const storeId=wx.getStorageSync('storeId')

    var phone=wx.getStorageSync('phone')
    var param = {
      phone: phone,
      code:code,
      macValue:deviceMac,
      storeId:storeId,
      
    }

    if(code==="A2"){
       param = {
        code:"A2",
        macValue:deviceMac,
        content:storeId,
        function_mode:"09",
        storeId:storeId
      }
    }

    Net.requestP("/api/lock/cmd", param, false, function (result) {
      // console.log("结果")
      console.log('getCommandUnlock', result)
      wx.hideLoading()
      self.sendData(result.data)

      //  self.sendData("A40000186997F86000000000000000040BD63114")//这里测试

      self.reportCommand(result.data) //写入日志
    })
  },

  /// 发送数据
  sendData: function (command) {
    
    this.data.device.value = command
    
    var self = this;
    var device = this.device;
    const value = device.value;
    if (value.lengtg < 1) {
      console.log('指令不能为空');
      return;
    }

    console.log(device+"发送数据sendData:-------"+value)
    let mtu = (23 - 3) * 2
    const packets = this.unpacket(value,mtu)
    console.log(packets)
    this.writePacket(device, packets, 0)

  },

  writePacket(device, packets, index) {
    if (packets.length <= index) {return}
    console.log('发送数据：' + packets[index])
    var self = this;
    ///十六进制转 bytearray
    var typedArray = new Uint8Array(packets[index].match(/[\da-f]{2}/gi).map(function (h) {
      return parseInt(h, 16)
    }))
    var buffer = typedArray.buffer
    console.log("特征ID：", device.service.writeUUID, "设备ID", device.deviceId, "服务ID", device.service.writeServiceId)
    wx.writeBLECharacteristicValue({
      deviceId: device.deviceId,
      serviceId: device.service.writeServiceId,
      characteristicId: device.service.writeUUID,
      value: buffer,
      success: function (res) {
        console.log('数据发送成功', res);
        if (index < packets.length - 1) {
          self.writePacket(device, packets, index+1)
        }
      },
      fail: function (res) {
        console.log('数据发送失败', res);
      }
    })
  },

  /// 根据最大传输值进行分包
 unpacket(value, mtu) {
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
},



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

   findDeviceType(device) {
     if(device.advertisServiceUUIDs){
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
     }
    
  
    return 'none'
  },




    closeBle(){
      //关闭
    wx.closeBluetoothAdapter();
  },
  openBluetoothAdapter() {
  //蓝牙初始化动作
  wx.openBluetoothAdapter({
    mode:"central",
    success: (res) => {
      console.log('openBluetoothAdapter success', res)
      //开启蓝牙扫描
      this.startBluetoothDevicesDiscovery()
    },
    fail: (res) => {
      if (res.errCode === 10001) {
        //手机蓝牙没开启，请开启
        wx.onBluetoothAdapterStateChange(function (res) {
          console.log('onBluetoothAdapterStateChange', res)
          if (res.available) {
            this.startBluetoothDevicesDiscovery()
          }
        })
      }
    }
  })
  },
  startBluetoothDevicesDiscovery() {
  //开始蓝牙扫描
  var that = this;
  if (that.data._discoveryStarted) {
    return
  }
  console.log("startBluetoothDevicesDiscovery.......")
  that.setData({_discoveryStarted:true});
  wx.startBluetoothDevicesDiscovery({
  // services:[],//只扫描这个设备
  allowDuplicatesKey: false,
    success: (res) => {
      console.log('startBluetoothDevicesDiscovery success', res)
      that.onBluetoothDeviceFound();
    },
  })
  },
  onBluetoothDeviceFound() {
  //开始蓝牙配对
  var that = this;
  wx.onBluetoothDeviceFound((res) => {

    var self = this;
    res.devices.forEach(device => {
        if (!device.name && !device.localName) {
          return
        }
        // console.log(device)
        var deviceType = self.findDeviceType(device)
        device.deviceType = deviceType
        
        
        if (deviceType === 'lock'){
          var service = {
            writeServiceId: '0000A0F0-0000-1000-8000-00805f9b34fb'.toUpperCase(),
            writeUUID: '0000A0F2-0000-1000-8000-00805f9b34fb'.toUpperCase(),
            notifyServiceId: '0000B0F0-0000-1000-8000-00805f9b34fb'.toUpperCase()
          }
          device.service = service
          //解析广播数据 device.advertisData 0001200210E34F0422000000F3FFFF6967501FCF8763D80E30
          device.listemData = self.parsingMacWithBuffer(device.advertisData);
          
          console.log(device.listemData)
          console.log(device.listemData.value)

          self.reportCommand(device.listemData.value);
          self.reportBroadcast(device.listemData.value)


          //判断是否未激活
          const lock=wx.getStorageSync('device')
          var resultStr=device.listemData.value;
          var substr = resultStr.substring(0, 4);
          
          // this.setData({
          //   connectState: 0
          // })

          console.log(device)
          self.device = device

          self.setData({
            device: device
          })

          const deviceMac=wx.getStorageSync('device')
          if (device.listemData.mac === deviceMac) {
            console.log('bbbbbbbb')
    
            console.log('发现设备---------------------------------------：' + device.listemData.mac)

            // 这个是检测广播，设备是否未激活，如果没有激活，就发A2指令激活
            if(substr==='0000'){
            
              //发送A2 
              self.lockCommand('A2')
              console.log("发送A2指令了")
      
              setTimeout(() => {
                //self.lockCommand("A0")//对时
              }, 500)
            }

            
  
            var version=resultStr.substring(6,8);
            console.log("硬件版本-----------------------------------"+version)
            self.setData({
              selectedDeviceVersion: version
            })

            //这里根据硬件型号，来确定是否有密码按键
            self.selectPage(version)
            
            //01 不带键盘
            //02 支持密码开门
            //03 支持反扫码开门
            //A1 不带密码开门
            //A2 支持密码开门
            //10 支持身份证刷卡


            self.connectDevice(self.device)
          }



        }


      })


  })
  },
  createBLEConnection(getDeviceId) {
  //链接蓝牙
  var that = this;
  wx.createBLEConnection({
    deviceId:getDeviceId,
    success: (res) => {
      //链接服务
      that.getBLEDeviceServices(getDeviceId)
    },
    fail:(err)=>{
      if(err.errCode = -1){
        //链接服务
      that.getBLEDeviceServices(getDeviceId)
      }
    }
  })
  },
  getBLEDeviceServices(getDeviceId) {
  //获取蓝牙服务
  var that = this;
  wx.getBLEDeviceServices({
    deviceId:getDeviceId,
    success: (res) => {
      for (let i = 0; i < res.services.length; i++) {
        if (res.services[i].isPrimary) {
          //是主服务，才进行对话
          that.setData({serviceId :res.services[i].uuid});
          that.getBLEDeviceCharacteristics(getDeviceId, that.data.serviceId);
          return
        }
      }
    }
  })
  },
  getBLEDeviceCharacteristics(deviceId, serviceId) {
  //获取特征值，开启监听数据，开启写数据准备
  var that = this;
  wx.getBLEDeviceCharacteristics({
    deviceId,
    serviceId,
    success: (res) => {
      console.log('getBLEDeviceCharacteristics success', res.characteristics)
      for (let i = 0; i < res.characteristics.length; i++) {
        let item = res.characteristics[i];
        if (item.properties.read) {
          //开启读数据准备
          wx.readBLECharacteristicValue({
            deviceId,
            serviceId,
            characteristicId: item.uuid,
          })
        }
        if (item.properties.write) {
          this.setData({canWrite:true,writecharacteristicId:item.uuid});
        }
        if (item.properties.notify || item.properties.indicate) {
          //支持通知,开启通知
          wx.notifyBLECharacteristicValueChange({
            deviceId,
            serviceId,
            characteristicId: item.uuid,
            state: true,
            success:(res)=>{
              //开启通知成功，开启监听read
              wx.onBLECharacteristicValueChange(that.listenReadValueChange);
            }
          })
        }
      }
    },
    fail(res) {
      console.error('getBLEDeviceCharacteristics', res)
    }
      })
      },
      listenReadValueChange(characteristic){
      //监听read 的数据值
        // console.log(characteristic.deviceId);

        var logStr=this.ab2hex(characteristic.value);
        var that = this;
        that.reportCommand(logStr);

        console.log("设备回调日志："+logStr);
      
      },
      // ArrayBuffer转16进制字符串示例
      ab2hex(buffer) {
      let hexArr = Array.prototype.map.call(
        new Uint8Array(buffer),
        function(bit) {
          return ('00' + bit.toString(16)).slice(-2)
        }
      )
      return hexArr.join('').toUpperCase();
      },
      writeBLECharacteristicValue(leddata) {
          console.log("write msg");
          var that = this;
          // 向蓝牙设备发送一个0x00的16进制数据
          let buffer = new ArrayBuffer(1)
          let dataView = new DataView(buffer)
          dataView.setUint8(0, leddata);
          wx.writeBLECharacteristicValue({
            deviceId: that.data.espdeviceId,
            serviceId: that.data.serviceId,
            characteristicId: that.data.writecharacteristicId,
            value: buffer,
            success:(res)=>{
              console.log("send msg:"+res)
            },
            fail:(err)=>{
              console.log(err);
            }
          })
      },


})