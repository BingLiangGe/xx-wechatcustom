// pages/Lock/Lock.js
var BlueTooth = require('../../utils/BlueTooth/blueTooth.js');
var Net = require('../../utils/config/network');
var Const = require('../../utils/config/Const.js');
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

    passwordInfo:'',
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
    currentPage: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var self = this;

    //这个是点主页面开锁按钮的mac 地址
    // const lock=wx.getStorageSync('device')

    // const firstDeviceMac=wx.getStorageSync('firstDeviceMac')
    // if(firstDeviceMac===lock){

    //    // 设置一个每秒执行一次的定时器
    // setInterval(() => {
    //   //这里判断 存在的设备mac 地址是否跟这个页面的mac 地址一样，如果是一样的话，就改connectState字段，

    //   var connectState=wx.getStorageSync('connectState')
    //   self.setData({
    //     connectState: connectState,
    //   })
    // }, 500);
    
    // }else{

    //   BlueTooth.addNotifiction(this.notifiction, this);
    //   this.openBluetoothAdapter()
    // }

      // BlueTooth.addNotifiction(this.notifiction, this);
      // this.openBluetoothAdapter()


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
   
    
    //这个代码是进到开锁页面，先去搜索，再连接，再点开锁
      BlueTooth.addNotifiction(this.notifiction, this);
      this.openBluetoothAdapter()    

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

    //deviceId: this.data.device.deviceId,
    // const lock=wx.getStorageSync('device')
    wx.closeBLEConnection({
      deviceId: this.data.device.deviceId,
      success: function (res) {

      },
    })

    wx.offBLEConnectionStateChange();
    wx.offBLECharacteristicValueChange();

    /// 停止搜索
    BlueTooth.stopBluetoothDevicesDiscovery()
    if (this.data.device != null) {
      BlueTooth.closeBLEConnection(this.data.device, function (result) {})
    }
    BlueTooth.removeNotifiction(this);


  },

  onNavBack() {
    // console.log("回")
  },

  /**
   * 复制密码
   */
  copyPassword() {
    wx.setClipboardData({
      data: this.data.passwordInfo,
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

    const lock=wx.getStorageSync('device')
    const storeId=wx.getStorageSync('storeId')
    this.lockCommand('A4',lock,storeId);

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
  },


  //初始化蓝牙模块
  openBluetoothAdapter: function () {
    console.log('openBluetoothAdapter')

    var self = this;
    BlueTooth.openBluetoothAdapter(function (result) {
      // console.log(result)
      self.startScan()
    })
  },

  /// 扫描设备
  startScan: function () {

    console.log('startScan:')
    const author = wx.getAppAuthorizeSetting()
    const deviceInfo = wx.getDeviceInfo()
    console.log(deviceInfo.platform)
    if (author.locationAuthorized !== 'authorized' && deviceInfo.platform === 'android') {
      wx.showModal({
        title: '需要开启定位权限',
        content: '发现蓝牙需要定位权限,需前往APP权限界面开启【定位】权限',
        complete: (res) => {
          if (res.confirm) {
            wx.openAppAuthorizeSetting()
          }
        }
      })
      return
    }

    console.log('showDevice000')
    this.setLinkTimeout()


    console.log('showDevice111')
    var self = this;
    self.setData({
      devices: [],
    })


    const lock=wx.getStorageSync('device')
    // const lock = this.device
    console.log(lock)
    console.log('showDevice:' + lock)
    wx.showNavigationBarLoading()
    BlueTooth.startScan(["0000A0F0-0000-1000-8000-00805f9b34fb", "0000B0F0-0000-1000-8000-00805f9b34fb"], function (res) {

      wx.setStorageSync(res.listemData.mac, res)

      console.log('搜索到蓝牙设备', res.listemData.mac)
      if (res.listemData.mac === lock) {
        self.connectDevice(res)
      }
    })
  },

  /// 连接设备
  connectDevice: function (device) {
    console.log('正在连接')
    // BlueTooth.stopBluetoothDevicesDiscovery()
    var self = this;
    wx.showLoading({
      title: '正在连接',
    })
    this.setData({
      connectState: 0,
      device: device
    })


    const param1 = {
      lockMAC: this.data.device.deviceId.replace(/:/g, "")
    }

    Net.requestP("credential/getCredentialNum", param1, false, function (result) {
      console.log('credentialNum', result)

    })

    console.log('开始连接')
    BlueTooth.createBLEConnection(device, function (result) {
      if (self.data.connectState === 2) {
        return;
      }
      console.log('连接成功33333#########################3')
      self.stopTimeout()
      self.setData({
        device: result,
      })
      /// 连接成功
      self.setData({
        connectState: 2
      })
      
      /// 上报广播数据
      self.reportBroadcast(result.listemData.value)

      const lock=wx.getStorageSync('device')
      var resultStr=result.listemData.value;
      var substr = resultStr.substring(0, 4);
      if(substr==='0000'){// 这个是检测广播，设备是否未激活，如果没有激活，就发A2指令激活
        
        //发送A2 
        self.lockCommand('A2',lock,'000000000002')
        console.log("发送A2指令了")

        setTimeout(() => {
          self.lockCommand("A0",lock,'000000000002')//对时
        }, 500)
      }


      console.log("上报广播数据："+self.data.device)
      self.lockCommand("A0",lock,'000000000002')//对时

      // setTimeout(() => {
      //   // self.lockCommand('A4') //开锁

      //   self.lockCommand('A2')
      // }, 500)
      wx.hideLoading()
      wx.hideNavigationBarLoading()
      wx.showToast({
        title: '连接成功',
      })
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
    // var lock = this.data.order.roomCO.deviceLockCO

    const lock=wx.getStorageSync('device')
    const param = {
      storeId: '000000000002',
      //deviceUuid: lock.uuid,
      //broadcast: broadcast

      deviceId: lock,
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
    // var lock = this.data.order.roomCO.deviceLockCO

    const lockMac=wx.getStorageSync('device')
    const storeId=wx.getStorageSync('storeId')
    

    const param = {
      storeId: storeId,
      deviceId: lockMac,
      content: content
    }
    console.log("上报门锁数据:-"+content)
    Net.requestPReply("doorlocklog/reply", param, false, function (result) {
      // console.log("结果")
      // console.log(result)
    })


    if(content.substring(0,2)==='B0'){
      //这里如果是E0 标识设备没有激活，需要重新发A2 指令

      const result= content.substring(12,14);
      console.log("结果"+result)

      //this.lockCommand("A2")
    }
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
      console.log('getCommandUnlock', result)
      wx.hideLoading()
      self.sendData(result.data)

      console.log('sendData', result.data)
      self.reportCommand(result.data) //写入日志
    })
  },

  /// 发送数据
  sendData: function (command) {
    this.data.device.value = command
    console.log('this.data.device', this.data.device)
    BlueTooth.writeBLECharacteristicValue(this.data.device)

    
  },

  /**
   * 接收监听事件
   */
  notifiction: function (info) {
    console.log('接收通知：');
    console.log(info)
    console.log(this.data.device)
    if (info.name === Const.connectSuccNotifiction) {
      if (info.info.deviceId === this.data.device.deviceId) {
        console.log('连接成功');
      }
    } else if (info.name === Const.disconnectNotifiction) {
      if (this.data.device === null) {
        return
      }
      if (info.info.deviceId === this.data.device.deviceId) {
        if (info.info.errorCode === 10003) {

          console.log('0000000000000000');

          this.connectDevice(this.data.device)
          this.setLinkTimeout()
        } else {
          wx.showToast({
            title: '蓝牙已断开',
            icon: 'error'
          })
        }
        this.setData({
          connectState: 1
        })
        //同时全局数据跟着改变
        console.log('断开连接');
      }
      // this.openBluetoothAdapter();
    } else if (info.name === Const.notifySuccNotifiction) {
      console.log('订阅成功');
    } else if (info.name === Const.cmdResultNotifiction) {
      const obj = info.info
      if (obj.cmd === "B0" || obj.cmd === "B1") {
        console.log("************************锁界面********************")
        // console.log(obj)
        if (obj.event === "open") {
          this.setData({
            connectState: 3
          })
        } else if (obj.event === "close") {
          this.setData({
            connectState: 2
          })
        }
        /// 上报B0,B1数据
        this.reportCommand(obj.data)
      }

    }
  },
  /**
   * ************************** 蓝牙连接超时机制 ******************************
   */
  setLinkTimeout() {
    this.stopTimeout()
    this.data.linkTimer = setTimeout(() => {
      /// 停止搜索
      BlueTooth.stopBluetoothDevicesDiscovery()

      console.log('1233333333333333333333333333---停止搜索-----连接失败');

      //这里出发离线密码功能
      //keyType==1 可以显示密码页面

      this.getOrderPassword()

      this.setData({
        connectState: 1,
        currentPage: 1,
        keyType: 1
      })


      
      wx.hideLoading()
    }, 7500)
  },

  /// 停止连接计时
  stopTimeout() {
    clearTimeout(this.data.linkTimer)
    this.data.linkTimer = null

  },


  //获取密码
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



})