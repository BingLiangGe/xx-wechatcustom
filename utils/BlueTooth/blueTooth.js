var hex = require('./hex'),
 array = require('./array'),
 String = require('./String.js'),
 MSNotifiction = require('../Notification/Notification'),
 Write = require('./writeValue.js'),
 MSConst = require('../config/Const.js');

var handle;
// var self = this;
handle = {

  Write,
  device: null,
  printDevice: null,
  /// 0: 未连接状态 1：正在连接 2： 连接成功
  connetState: 0,
  devices: [],
  connectedDevices:[],
  chs: [],
  resultDevicesCallback: null,
  resultConnectCallback:null,
  /// 数据回调
  resultCallback:null,
  timer: null,  //计时器
  mtu: 23,
  //初始化蓝牙模块
  openBluetoothAdapter: function (cd) {
    var self = this;
    
    wx.openBluetoothAdapter({
      success: function (res) {
        console.log(res)
        typeof cd == "function" && cd(res)
      },
      fail: function (res) {
        console.log(res);
        
        wx.showModal({
          title: '提示',
          content: '请检查手机蓝牙权限是否开启',
        })
      }
    })
  },
  // 获取本机蓝牙适配器状态
  getBluetoothAdapterState() {
    var self = this;
    wx.getBluetoothAdapterState({
      success: (res) => {
        console.log('getBluetoothAdapterState', res)
        if (res.discovering) {
          self.onBluetoothDeviceFound()
        } else if (res.available) {
          self.startBluetoothDevicesDiscovery()
        }
      }
    })
  },

  addNotifiction: function (selector, observer) {
    MSNotifiction.addNotification(MSConst.scanOutTimerNotifiction, selector, observer);
    MSNotifiction.addNotification(MSConst.connectSuccNotifiction,selector,observer);
    MSNotifiction.addNotification(MSConst.disconnectNotifiction, selector, observer);
    MSNotifiction.addNotification(MSConst.notifySuccNotifiction, selector, observer);
    MSNotifiction.addNotification(MSConst.cmdResultNotifiction, selector, observer);
  },
  /// 删除通知
  removeNotifiction: function (observer) {
    MSNotifiction.removeNotification(MSConst.scanOutTimerNotifiction, observer);
    MSNotifiction.removeNotification(MSConst.connectSuccNotifiction,observer);
    MSNotifiction.removeNotification(MSConst.disconnectNotifiction, observer);
    MSNotifiction.removeNotification(MSConst.notifySuccNotifiction, observer);
    MSNotifiction.removeNotification(MSConst.cmdResultNotifiction, observer);
  },

  /// 监听数据回调
  monitorResultCallback:function (callback) {
    this.resultCallback = callback
  },
/**
 * 开启计时器
 */
 openInterval: function () {
   if (this.timer != null) {
     this.closeInterval();
   }

  var self = this;
   this.timer = setInterval(function () {//这里把setInterval赋值给变量名为timer的变量
     self.stopBluetoothDevicesDiscovery();
    // MSNotifiction.postNotificationName(MSConst.scanOutTimerNotifiction,null);
   }, 30000) //30s
 },

/**
 * 关闭计时器
 */
  closeInterval: function () {
    clearInterval(this.timer);
    console.log('销毁计时器');
    this.timer = null;
  },


  // 开始搜索
  startScan: function (services,callback) {
    this.getBluetoothDevices()
    if (this._discoveryStarted === true) {
      return
    }
    var self = this;
    // this.openInterval();
    
    this.devices = [];

    
    self.resultDevicesCallback = callback;
    console.log('开始扫描');
    this.foundDevices = []
    this._discoveryStarted = true
    // typeof self.resultDevicesCallback == "function" && self.resultDevicesCallback(self.device)
    wx.startBluetoothDevicesDiscovery({
      allowDuplicatesKey: false, //是否重复上报同一台设备
      services: services,

      success: function (res) {
        console.log('startBluetoothDevicesDiscovery success', res)
        self.onBluetoothDeviceFound()
      },
      fail: function (res) {
        console.log(res);
      }
    })
  },

  /// 解析设备
  parsingDevices: function (devices, callback) {
    var self = this;
    devices.forEach(device => {
      if (!device.name && !device.localName) {
        return
      }
      console.log(device)
      var deviceType = String.findDeviceType(device)
      device.deviceType = deviceType
      
      if (deviceType === 'print') {
        var service = {
          writeServiceId: 'E7810A71-73AE-499D-8C15-FAA9AEF0C3F2',
          writeUUID: 'BEF8D6C9-9C21-4C9E-B632-BD58C1009F9F'
        }
        device.service = service
        typeof self.resultDevicesCallback == "function" && self.resultDevicesCallback(device)
      } else if (deviceType === 'lock'){
        var service = {
          writeServiceId: '0000A0F0-0000-1000-8000-00805f9b34fb'.toUpperCase(),
          writeUUID: '0000A0F2-0000-1000-8000-00805f9b34fb'.toUpperCase(),
          notifyServiceId: '0000B0F0-0000-1000-8000-00805f9b34fb'.toUpperCase()
        }
        device.service = service
        //解析广播数据
        device.listemData = String.parsingMacWithBuffer(device.advertisData);
        console.log('发现设备：' + device.listemData.mac)
        console.log(device.listemData)
        self.device = device
        typeof self.resultDevicesCallback == "function" && self.resultDevicesCallback(device)
      }
    })
  },
  //  结束扫描
  stopBluetoothDevicesDiscovery: function () {

    if (this.timer != null) {
      this.closeInterval();
    }
    this._discoveryStarted = false;
    wx.stopBluetoothDevicesDiscovery()
    console.log('结束扫描');
  },

  //监听发现新设备事件
  onBluetoothDeviceFound() {
    var self = this;
    wx.onBluetoothDeviceFound(function (res) {
      self.parsingDevices(res.devices,function (result) {

      })
    })
  },
  //获取所有已搜索的设备
  getBluetoothDevices() {

    var self = this
    wx.getBluetoothDevices({
      success: function (res) {
        console.log("已搜索的设备")
        self.parsingDevices(res.devices,function (result) {

        })
      },
    })


  },

  //创建连接
  createBLEConnection: function(e,resultCallback) {

    this.resultConnectCallback = resultCallback;
    this.connetState = 1
    var self = this;
    this.device = e;
    this.device.chs = [];
    const deviceId = e.deviceId


    self.getMTU(deviceId)
    if (self.device !== undefined && self.device.connected) {
      console.log('此设备已经连接');
      return
    }
    

     console.log('连接设备');
    wx.createBLEConnection({
      deviceId,
      success: (res) => {        
        self.getBLEDeviceServices(deviceId)
      },
      fail: (res) => {
      console.log('连接失败', res);
      }
    })
    // self.stopBluetoothDevicesDiscovery()
    
  },

  getMTU: function(deviceId) {
    var self = this;
    // wx.setBLEMTU({
    //   deviceId: deviceId,
    //   mtu: 200,
    // });
    wx.getBLEMTU({
      deviceId: deviceId,
      writeType: 'write',
      success (res) {
        self.mtu = res.mtu
        console.log(res)
      }
    })
  },
  /**
   * 关闭所有连接
   */
  closeAllBLEConnection: function () {
    this.closeBLEConnection(this.device, function(result){});
  },
  /**
   * 关闭连接
   */
  closeBLEConnection(e, disconnnectCallback) {

    console.log("断开连接")
    var self = this;
    self.device = e
    const deviceId = e.deviceId;
    this.connetState = 0
    self.device.connected = false;
    self.device.canWrite = false;
    self.device.chs = [];
    wx.closeBLEConnection({
      deviceId: deviceId,

      success (res) {
          console.log(res)
          self.device = null
          typeof disconnnectCallback == "function" && disconnnectCallback(self.device)
        },
    })
  
  },

  //获取外围设备的服务
  getBLEDeviceServices(deviceId) {
    var self = this;
    console.log('获取服务')
    this.device.chs = [];
    wx.getBLEDeviceServices({
      deviceId,
      success: (res) => {
        console.log(res)
        self.getBLEDeviceCharacteristics(deviceId, self.device.service.writeServiceId)
        if (self.device.deviceType === 'lock') {
          self.getBLEDeviceCharacteristics(deviceId, self.device.service.notifyServiceId)
        }
      }
    })
  },

  //获取外围设备的特征值
  getBLEDeviceCharacteristics(deviceId, serviceId) {
    var that = this;
    wx.getBLEDeviceCharacteristics({
      deviceId,
      serviceId,
      success: (res) => {
        console.log('getBLEDeviceCharacteristics success', res.characteristics)
  
        // that.device.serviceId = '00000AF0-0000-1000-8000-00805F9B34FB'
        /// 遍历该服务的所有特征
        for (let i = 0; i < res.characteristics.length; i++) {
          let item = res.characteristics[i]
          that.device.chs.push(item)
          console.log('特征:'+item.uuid);
          console.log('属性:'+item.properties);
          if (item.properties.write) {
            that.device.canWrite = true;
            that.device.service.writeUUID = item.uuid
            console.log(that.device)
          }
          if (item.properties.notify || item.properties.indicate) {
            /// 对可订阅的特征进行订阅
            wx.notifyBLECharacteristicValueChange({
              deviceId,
              serviceId,
              characteristicId: item.uuid,
              state: true,

              success: (res) => {
                console.log(res,item.uuid);
                  console.log('订阅成功');
                  that.device.connected = true
                  // MSNotifiction.postNotificationName(MSConst.notifySuccNotifiction, that.device);
                  typeof that.resultCallback == "function" && that.resultCallback({name:MSConst.notifySuccNotifiction, info:that.device})
                  typeof that.resultConnectCallback == "function" && that.resultConnectCallback(that.device)
              }
            })
          }
        }
        console.log('已连接的设备：' + that.device.listemData.mac);
        //block回调
        // typeof that.resultConnectCallback == "function" && that.resultConnectCallback(that.device)
      },
      fail(res) {
        console.error('getBLEDeviceCharacteristics', res)
      }
    })

    that.listenCharacteristicValueChange();

  },


  /**
   * 监听设备的连接状态事件，包括开发者主动连接或断开连接，设备丢失，连接异常断开等等
   * 
   * errorCode:
   * 0 连接成功
   * 10003 异常断开
   * 
   */
  listenBLEConnectionStateChange() {

    var self = this;
    wx.onBLEConnectionStateChange(function (res){
      console.log("连接状态改变")
      console.log(res)
      // 该方法回调中可以用于处理连接意外断开等异常情况
      if (res.connected === false) {
        typeof self.resultCallback == "function" && self.resultCallback({name:MSConst.disconnectNotifiction, info:res})
        MSNotifiction.postNotificationName(MSConst.disconnectNotifiction, res);
      }
      // if (res.errorCode === 0) {
      //   if (res.connected == true && self.connetState == 1) {
      //     console.log("连接成功")
      //     self.connetState = 2

      //     self.device.connected = res.connected;
      //     MSNotifiction.postNotificationName(MSConst.connectSuccNotifiction, self.device);
      //   }
        
      // }
      // else if (res.errorCode === 10003 && self.connetState != 0) {
      //   self.connetState = 0
      //   self.device.connected = false;
      //   MSNotifiction.postNotificationName(MSConst.disconnectNotifiction,self.device);

      // }
      console.log(`连接状态：device ${res.deviceId} errcode ${res.errorCode} state has changed, connected: ${res.connected}`)
    })
  },
  /**
   * 监听数据接收
   */
  listenCharacteristicValueChange() {
    var self = this;

    // 操作之前先监听，保证第一时间获取数据 监听数据接收
    wx.onBLECharacteristicValueChange((characteristic) => {

      
      const character = array.objInArray(this.device.chs, "uuid", characteristic.characteristicId)
      var value = hex.ab2hex2(characteristic.value)
      console.log('接收数据：' + value)
      var header = String.parsingCmdHeader(value)
      if (header.cmd === "B0") {
        /// B0 消息 ：执行结果上报
       let obj = String.parsingB0ReportWithHex(value);
       console.log('>>>>>>>>>>>>>>>>>> B0 上报数据 <<<<<<<<<<<<<<<')
      //  const keys = Object.keys(obj)
       for (const key in obj) {
         console.log(key + ' : ' + obj[key])
       }
       typeof self.resultCallback == "function" && self.resultCallback({name:MSConst.cmdResultNotifiction, info:obj})
       MSNotifiction.postNotificationName(MSConst.cmdResultNotifiction, obj);
      } else if (header.cmd === "B1") {
        /// B1消息： 物理操作上报
        let obj = String.parsingB1ReportWithHex(value);
        console.log('>>>>>>>>>>>>>>>>>> B1 上报数据 <<<<<<<<<<<<<<<<')
        console.log('MSConst.cmdResultNotifiction',MSConst.cmdResultNotifiction);

        for (const key in obj) {
          console.log(key + ' : ' + obj[key])
        }
        typeof self.resultCallback == "function" && self.resultCallback({name:MSConst.cmdResultNotifiction, info:obj})
        MSNotifiction.postNotificationName(MSConst.cmdResultNotifiction, obj);
      } else {
        typeof self.resultCallback == "function" && self.resultCallback({name:MSConst.cmdResultNotifiction, info:header})
        MSNotifiction.postNotificationName(MSConst.cmdResultNotifiction, {data: value});
      }
      
      // console.log(character.value)
      //block回调
      typeof self.resultChs == "function" && self.resultChs([])
    })
  },

  //写数据
  writeBLECharacteristicValue(device) {
    var self = this;
    this.device = device;
    const value = device.value;
    if (value == "") {
      console.log('指令不能为空');
      return;
    }
    let mtu = (this.mtu - 3) * 2
    const packets = String.unpacket(value,mtu)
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
  //关闭蓝牙模块
  closeBluetoothAdapter() {
    wx.closeBluetoothAdapter()
    this._discoveryStarted = false
  }



}

module.exports = handle;