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
    a1options: ['开锁-应急权限', '开锁-普通权限', '干接点开锁-普通权限', '干接点开锁-应急权限',
    '开启语音','关闭语音','开启按键功能','关闭按键功能','常开模式','恢复出厂设置','清除缓存','重启设备','进入升级模式','强制恢复出厂设置','清除门锁日志'], 

    a4options:['开锁-蓝牙应急开锁权限','开锁-蓝牙普通开锁权限','开锁-客户卡单开应急权限','开锁-客户卡单开普通权限','开锁-楼层开普通权限[mac地址位用卡UUID代替)','开锁-楼层开应急权限位用卡UUID代替)','开锁-楼栋普通开锁','开锁-楼栋应急开锁','开锁-全通应急开锁','开锁-全通普通开锁'],
    a1Mode:'',
    macValue:'',
    storeValue:'',
    inputValue: '',
    floorValue:'',
    floor1Value:'',
    jiIdValue:'',
    content:'',
    function_mode:'',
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
    cmdFlage:0
  },

  bindPickerA4Change: function(e) {
    this.setData({
      index: e.detail.value
    })

    var value=e.detail.value;
    var mode;
    if(value==0){
      mode='01';
    }
    if(value==1){
      mode='02';
    }
    if(value==2){
      mode='03';
    }
    if(value==3){
      mode='04';
    }
    if(value==4){
      mode='05';
    }
    if(value==5){
      mode='06';
    }
    if(value==6){
      mode='07';
    }
    if(value==7){
      mode='08';
    }
    if(value==9){
      mode='09';
    }
    if(value==10){
      mode='0A';
    }
    if(value==11){
      mode='0B';
    }
    if(value==12){
      mode='0C';
    }
    if(value==13){
      mode='0D';
    }
    if(value==14){
      mode='0F';
    }

    console.log(mode)

    wx.showLoading({
      title: '正在请求指令...',
    })

    this.lockCommand('A4',mode);
  },

  bindPickerChange: function(e) {
    this.setData({
      index: e.detail.value
    })

    var value=e.detail.value;
    var mode;
    if(value==0){
      mode='01';
    }
    if(value==1){
      mode='02';
    }
    if(value==2){
      mode='03';
    }
    if(value==3){
      mode='04';
    }
    if(value==4){
      mode='05';
    }
    if(value==5){
      mode='06';
    }
    if(value==6){
      mode='07';
    }
    if(value==7){
      mode='08';
    }
    if(value==9){
      mode='09';
    }
    if(value==10){
      mode='0A';
    }
    if(value==11){
      mode='0B';
    }
    if(value==12){
      mode='0C';
    }
    if(value==13){
      mode='0D';
    }
    if(value==14){
      mode='0F';
    }

    console.log(mode)

    wx.showLoading({
      title: '正在请求指令...',
    })

    this.lockCommand('A1',mode);
  },

  //扫码
  scanCode: function() {
		var that = this;
		wx.scanCode({ //扫描API
			success(res) { //扫描成功
				console.log(res.result) //输出回调信息
				that.setData({
					macValue: res.result
        });
        
        wx.setStorageSync('macValue', res.result)
				wx.showToast({
					title: '成功',
					duration: 1000
				})
			}
		})
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    var deviceId=wx.getStorageSync('deviceId')
    const device=wx.getStorageSync('device')

    console.log(deviceId)
    const height = app.getSafeHeight()
    // this.setData({
    //   screenWidth: windWidth,
    //   safeHeight: height,
    //   deviceId: deviceId,
    //   device:device
    // })

    this.setData({
      screenWidth: windWidth,
      safeHeight: height,
    })


    // var order = wx.getStorageSync('selectedOrder')
    // this.setData({
    //   order: order
    // })
    ///添加监听事件
    BlueTooth.addNotifiction(this.notifiction, this);

    // this.processingDevice(order.roomCO.deviceLockCO)

    //初始化蓝牙模块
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

    // BlueTooth.monitorResultCallback(function (info) {
    //   self.notifiction(info)
    // })

    const macValue=wx.getStorageSync('macValue')
    const storeValue=wx.getStorageSync('storeValue')
    const floorValue=wx.getStorageSync('floorValue')
    const floor1Value=wx.getStorageSync('floor1Value')
    const jiIdValue=wx.getStorageSync('jiIdValue')
    const content=wx.getStorageSync('content')
    const function_mode=wx.getStorageSync('function_mode')
    
    
    this.setData({
      macValue: macValue,
      storeValue:storeValue,
      floorValue:floorValue,
      floor1Value:floor1Value,
      jiIdValue:jiIdValue,
      function_mode:function_mode,
      content:content
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  a0Fun(){
    var self = this;
    console.log(self.data.storeValue)
    console.log(self.data.macValue)

    


    self.cmdFlage=0;
    this.setData({
      cmdFlage: 0
    });

    self.lockCommand('A0') 

    console.log(this.cmdFlage)
  },

  a1Fun(){
    var self = this;
    console.log(self.data.storeValue)
    console.log(self.data.macValue)

    self.cmdFlage=1;

    this.setData({
      cmdFlage: 1
    });

    console.log(this.cmdFlage)

    // self.lockCommand(1) 
  },

  a2Fun(){
    var self = this;
    console.log(self.data.storeValue)
    console.log(self.data.macValue)

    // self.lockCommand('A2') 

    this.setData({
      cmdFlage: 2
    });

    self.lockCommand('A2') 
  },

  a3Fun(){
    var self = this;
    console.log(self.data.storeValue)
    console.log(self.data.macValue)

    // self.lockCommand('A3') 

    this.setData({
      cmdFlage: 3
    });
  },
  a4Fun(){
    var self = this;
    console.log(self.data.storeValue)
    console.log(self.data.macValue)

    // self.lockCommand('A4') 

    this.setData({
      cmdFlage: 4
    });
  },

  handleTestFloorValue:function(e){
    this.setData({
      floorValue: e.detail.value
    });

    wx.setStorageSync('floorValue', this.data.floorValue)
  },

  handleTestFloor1Value:function(e){
    this.setData({
      floor1Value: e.detail.value
    });

    wx.setStorageSync('floor1Value', this.data.floor1Value)
  },

  handleContentValue:function(e){
    this.setData({
      content: e.detail.value
    });

    wx.setStorageSync('content', this.data.content)
  },

  handleFunctionModeValue:function(e){
    this.setData({
      function_mode: e.detail.value
    });

    wx.setStorageSync('function_mode', this.data.function_mode)
  },

  handleTestJiIdValueValue:function(e){
    this.setData({
      jiIdValue: e.detail.value
    });

    wx.setStorageSync('jiIdValue', this.data.jiIdValue)
  },

  //设备Mac 信息
  handleTestMac: function(e) {
    this.setData({
      macValue: e.detail.value
    });

    wx.setStorageSync('macValue', this.data.macValue)
  },

  //店标识读取信息
  handleTestStoreId: function(e) {
    this.setData({
      storeValue: e.detail.value
    });

    wx.setStorageSync('storeValue', this.data.storeValue)
  },

  handleInput: function(e) {
    this.setData({
      inputValue: e.detail.value,
      storeValue:e.detail.value,
      macValue:e.detail.value,
    });
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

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
    // this.setData ({
    //   connectState: 3
    // })
    wx.showLoading({
      title: '正在请求指令...',
    })
    // this.reportBroadcast("0000200206E32F0F2200000BEEFFDCDE586A4DAA")
    // this.lockCommand("A102")

    this.lockCommand('A4');
    // this.reportCommand("B1680F9AA30004F4FFFFFFBC04FF150000031501")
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


    // console.log('lock', this.data.order)

    // const lock = this.data.order.roomCO.deviceLockCO

    // const lock=wx.getStorageSync('device')
    // const lock = this.device
    // console.log(lock)
    wx.showNavigationBarLoading()
    BlueTooth.startScan(["0000A0F0-0000-1000-8000-00805f9b34fb", "0000B0F0-0000-1000-8000-00805f9b34fb"], function (res) {

      const macValue=wx.getStorageSync('macValue')

      console.log('lock.uuid',macValue)
      console.log('lock.uuid',macValue)



      if (res.listemData.mac === macValue) {
        console.log('bbbbbbbb')

        self.connectDevice(res)
      }
    })
  },

  /// 连接设备
  connectDevice: function (device) {
    console.log('正在连接')
    BlueTooth.stopBluetoothDevicesDiscovery()
    var self = this;
    wx.showLoading({
      title: '正在连接',
    })
    this.setData({
      connectState: 0,
      device: device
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
      console.log(self.data.device)
      setTimeout(() => {
        // self.lockCommand("A0")
        //self.lockCommand(2) //对时
      }, 1000)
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
   *  获取订单密码
   */
  getOrderPassword() {
    var self = this

    // const lock=wx.getStorageSync('device')

    // const param = {
    //   storeId: this.data.order.storeId,
    //   orderId: this.data.order.orderId
    // }
    // Net.requestP("room/live/order/password", param, true, function (result) {
    //   // console.log("结果")
    //   // console.log(result)
    //   self.setData({
    //     passwordInfo: result
    //   })
    // })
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
      storeId: lock.storeId,
      //deviceUuid: lock.uuid,
      //broadcast: broadcast

      deviceId: lock.deviceMac,
      content: broadcast
    }
    console.log("上报广播数据")
    // Net.requestP("broadcast/add", param, false, function (result) {
    // })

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

    const lock=wx.getStorageSync('device')
    

    const macValue=wx.getStorageSync('macValue')
    const storeValue=wx.getStorageSync('storeValue')

    const param = {
      storeId: storeValue,
      deviceId: macValue,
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
  lockCommand(code,mode) {
    // console.log(this.data.order)
    var self = this
    // var lock = this.data.order.roomCO.deviceLockCO

    const lock=wx.getStorageSync('device')
    var phone=wx.getStorageSync('phone')

    var macValue=wx.getStorageSync('macValue')
    var storeValue=wx.getStorageSync('storeValue')
    const floorValue=wx.getStorageSync('floorValue')
    const floor1Value=wx.getStorageSync('floor1Value')
    const jiIdValue=wx.getStorageSync('jiIdValue')
    const function_mode=wx.getStorageSync('function_mode')
    const content=wx.getStorageSync('content')



    const param = {
      cmd_header:code,
      device_id:macValue,
      function_mode:mode,
      hotel_uuid:storeValue,
      floor_num:floorValue,
      build_num:floor1Value,
      baseId:jiIdValue,
      content:content,
      function_mode:function_mode

    }

    //  

    ///api/lock/getCommandUnlock


    Net.requestP("/api/lock/cmd1", param, false, function (result) {
      // console.log("结果")
      console.log('getCommandUnlock', result)
      wx.hideLoading()
      self.sendData(result.data)
      self.reportCommand(result.data) //写入日志
    })
  },

  /// 发送数据
  sendData: function (command) {
    this.data.device.value = command
    // this.data.device.value = command.value

    console.log('this.data.device', this.data.device)

    BlueTooth.writeBLECharacteristicValue(this.data.device)
    // wx.showToast({
    //   title: '指令已下发',
    //   icon: 'success'
    // })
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

      console.log('1233333333333333333333333333');

      this.setData({
        connectState: 1,
        currentPage: 1
      })
      wx.hideLoading()
    }, 7500)
  },

  /// 停止连接计时
  stopTimeout() {
    clearTimeout(this.data.linkTimer)
    this.data.linkTimer = null

  }

})