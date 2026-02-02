// app.js
var Net = require('./utils/config/network');
var BlueTooth = require('./utils/BlueTooth/blueTooth.js');


App({
  
  onLaunch: function (options) {
    console.log('App onLaunch options:', options);
    wx.setStorageSync('addPerson', false)
    const that = this;
    this.calculateNavBarHeight()
    // // 展示本地存储能力
    // const logs = wx.getStorageSync('logs') || []
    // logs.unshift(Date.now())
    // wx.setStorageSync('logs', logs)
    const scene = options.scene;
    if (scene === 1011) {
      
    } else {
      // this.checkLogin()
      wx.redirectTo({
        url: '/pages/main/main',
      })
    }
    
    wx.openBluetoothAdapter({
      success: function (res) {
        console.log('Bluetooth adapter opened');
        that.checkLocationPermission()

        //这里判断蓝牙是打开的情况下，去缓存里面读取storeList对象，然后判断是否有长度
        //有的话，就默认把第一个连接连接上，

        console.log("监听蓝牙连接状态")
        BlueTooth.listenBLEConnectionStateChange()
    
    //      // 读取缓存
    // const storeList = wx.getStorageSync('storeList') || [];

    // const device=wx.getStorageSync('device')

    // if (storeList.length > 0 && device.length >1) {
    //   const firstItem = storeList[0];
    //   console.log(firstItem.store.code)
    //   console.log(firstItem.room.deviceId)

    //   wx.setStorageSync('firstDeviceMac', firstItem.room.deviceId)
    //   wx.setStorageSync('firstStoreCode', firstItem.store.code)

    //   console.log("firstDeviceMac",firstItem.room.deviceId)
    //   console.log("firstStoreCode",firstItem.store.code)

    //   //这里去搜索 firstDeviceMac
    //   BlueTooth.addNotifiction(this.notifiction, this);
    //   that.openBluetoothAdapter()


    // }else{
    //   /// 停止搜索
    //   console.log("停止搜索")
    //   BlueTooth.stopBluetoothDevicesDiscovery()
    //   if (this.data.device != null) {
    //     BlueTooth.closeBLEConnection(this.data.device, function (result) {})
    //   }
    //   BlueTooth.removeNotifiction(this);
    // }

    // setInterval(() => {
    //   BlueTooth.addNotifiction(this.notifiction, this);
    //   that.openBluetoothAdapter()

    // }, 3000);
        

    

      },


      fail: function (res) {
        console.error(res);
      }
    });

   
    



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

    console.log('startScan:扫描设备')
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
    
    wx.showNavigationBarLoading()
    BlueTooth.startScan(["0000A0F0-0000-1000-8000-00805f9b34fb", "0000B0F0-0000-1000-8000-00805f9b34fb"], function (res) {
      // console.log('搜索到蓝牙设备', res.listemData.mac)

      wx.setStorageSync(res.listemData.mac, res)

      // if (res.listemData.mac === lock) {
      //   console.log('bbbbbbbb')

      //   self.connectDevice(res)
      // }
    })
  },

  /// 连接设备
  connectDevice: function (device) {
    console.log('正在连接')
    BlueTooth.stopBluetoothDevicesDiscovery()
    var self = this;
   

    // 设置一个每秒执行一次的定时器
    setInterval(() => {
      //console.log('这行代码每秒执行一次');

      //console.log('开始连接')
      


    }, 3000);


    BlueTooth.createBLEConnection(device, function (result) {

      console.log('连接成功33333#########################3')

      const firstStoreCode = wx.getStorageSync('firstStoreCode')

      var resultStr=result.listemData.value;
      var substr = resultStr.substring(0, 4);
      if(substr==='0000'){// 这个是检测广播，设备是否未激活，如果没有激活，就发A2指令激活

        //发送A2 
        self.lockCommand('A2',device.listemData.mac,firstStoreCode)
        console.log("发送A2指令了")
      }

      console.log("上报广播数据："+result.listemData.value)
      const param = {
        storeId: firstStoreCode,
        deviceId: device.listemData.mac,
        content: result.listemData.value
      }
      console.log("上报门锁数据:-"+result.listemData.value)
      Net.requestPReply("doorlocklog/reply", param, false, function (result) {
      })


      wx.setStorageSync('bleDevice', device)
      wx.setStorageSync('connectState', 2)

      wx.hideLoading()
      wx.hideNavigationBarLoading()
      //连接成功


      wx.setStorageSync('blueStatus', true)
      
    })

    
  },


  lockCommand(code,deviceMac,storeId) {
    var self = this
    var param = {
     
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
      //self.sendData(result.data)

      const bleDevice=wx.getStorageSync('bleDevice')
      bleDevice.value=result.data

      console.log('发送写入蓝牙指令：', bleDevice)

      BlueTooth.writeBLECharacteristicValue(bleDevice)

      console.log('sendData', result.data)
      //self.reportCommand(result.data) //写入日志
    })
  },



  //  /// 停止连接计时
  //  stopTimeout() {
  //   clearTimeout(this.data.linkTimer)
  //   this.data.linkTimer = null

  // },

  // /**
  //  * ************************** 蓝牙连接超时机制 ******************************
  //  */
  // setLinkTimeout() {
  //   this.stopTimeout()
  //   this.linkTimer = setTimeout(() => {
  //     /// 停止搜索
  //     BlueTooth.stopBluetoothDevicesDiscovery()

  //     console.log('1233333333333333333333333333');

  //     wx.setStorageSync('connectState', 1)
  //     this.setData({
  //       connectState: 1,
  //       currentPage: 1,
  //       blueStatus:false,
        
  //     })
  //     wx.hideLoading()
  //   }, 7500)
  // },























  // 2. 检查地理位置权限状态
  checkLocationPermission: function() {
    const that = this;
    
    wx.getSetting({
      success: (res) => {
        const authStatus = res.authSetting['scope.userLocation'];
        
        if (authStatus === true) {
          // 状态 A: 已授权，直接开始搜索
          console.log('位置权限已授权，可以搜索蓝牙');
        } else if (authStatus === false) {
          // 状态 B: 已拒绝授权 (可能已勾选“不再询问”，尤其是在 Android 上)
          that.showPermissionDeniedModal();
          
        } else {
          // 状态 C: 首次请求授权 (authStatus 为 undefined 或 null)
          that.requestLocationPermission();
        }
      },
      fail: (err) => {
        console.error('获取设置失败', err);
      }
    });
  },

  // 3. 首次请求授权
  requestLocationPermission: function() {
    const that = this;
    
    wx.authorize({
      scope: 'scope.userLocation',
      success: () => {
        // 用户同意授权，开始搜索
      },
      fail: (err) => {
        // 用户拒绝授权
        console.error('用户拒绝授权地理位置', err);
        that.showPermissionDeniedModal();
      }
    });
  },

  // 4. 权限被拒绝后的引导弹窗
  showPermissionDeniedModal: function() {
    const that = this;
    
    wx.showModal({
      title: '权限申请',
      content: '搜索附近蓝牙设备需要地理位置权限，请前往设置开启。',
      confirmText: '去设置',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 引导用户跳转到设置页
          wx.openSetting({
            success: (settingRes) => {
              if (settingRes.authSetting['scope.userLocation']) {
                // 用户在设置中打开了权限
              } else {
                wx.showToast({
                  title: '权限未授予，无法搜索',
                  icon: 'none'
                });
              }
            }
          });
        }
      }
    });
  },
  /// 检查登录是否过期
  checkLogin() {
    const currentStamp = Date.now() / 1000
    // console.log(currentStamp)
    var expireStamp = wx.getStorageSync('expireDate')
    if (expireStamp.length === 0) {
      expireStamp = 0
    }
    if (expireStamp === null) {
      expireStamp = 0
    }
    console.log(expireStamp)
    if (expireStamp === 0) {
      wx.redirectTo({
        url: '/pages/login/login',
      })
      console.log('进入登录界面')
      return
    }
    if (expireStamp > currentStamp) {
      wx.redirectTo({
        url: '/pages/main/main',
      })
      console.log('进入主页面')
    } else {
      // wx.showToast({
      //   title: 'token已过期，需重新登录',
      //   icon: 'error'
      // })
      wx.redirectTo({
        url: '/pages/login/login',
      })
      console.log('进入登录界面')
    }
  },

  calculateNavBarHeight() {
    // 获取系统信息
    const systemInfo = wx.getSystemInfoSync()
    const navheight = systemInfo.platform === 'ios' ? 44 : 48
    // 计算不同部分高度
    this.globalData.statusBarHeight = systemInfo.statusBarHeight
    this.globalData.navBarHeight = navheight
    this.globalData.safeHeight =  systemInfo.screenHeight - systemInfo.statusBarHeight - navheight
    this.globalData.safrWidth = systemInfo.windowWidth
    console.log('状态栏高度' + this.globalData.statusBarHeight)
    console.log('标题栏高度' + this.globalData.titleBarHeight)
  },

  // 获取导航栏高度的公共方法
  getNavBarHeight() {
    return this.globalData.navBarHeight
  },

   // 获取安全可用高度的公共方法
   getSafeHeight() {
    return this.globalData.safeHeight
  },

   // 获取安全可用宽度的公共方法
   getSafeWidth() {
    return this.globalData.safrWidth
  },
  globalData: {
    userInfo: null,
    navBarHeight: 0,     // 导航栏总高度
    statusBarHeight: 0, // 状态栏高度
    safeHeight: 0,   // 标题栏高度
    safrWidth: 0
  }
})
