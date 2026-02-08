// pages/main/main.js
var Net = require('../../utils/config/network');
var Array = require('../../utils/BlueTooth/array')
var BlueTooth = require('../../utils/BlueTooth/blueTooth.js');
const app = getApp()

var windWidth = wx.getSystemInfoSync().windowWidth;
Page({
  /**
   * 
   {
        createdAt: "2025-05-15 15:26:33",
        createdBy: 3,
        createdPhone: "13424267662",
        id: 153,
        liveInAt: "2025-05-15 15:26:00",
        liveOutAt: "2025-05-15 16:00:00",
        orderId: 102,
        phone: "13809744568",
        roomId: 9,
        status: 1,
        storeId: 100000000001,
        updatedAt: "2025-05-15 15:26:33",
        updatedBy: 3,
        updatedPhone: "13424267662",
        liveOrderCO: {
          createdAt: "2025-05-15 15:26:33",
          createdBy: 3,
          createdPhone: "13424267662",
          deleted: 1,
          id: 102,
          liveInAt: "2025-05-15 15:26:00",
          liveOutAt: "2025-05-15 16:00:00",
          livePersonCOList: null,
          roomCO: null,
          roomId: 9,
          status: 1,
          storeId: 100000000001,
          updatedAt: "2025-05-15 15:26:33",
          updatedBy: 3,
          updatedPhone: "13424267662",
        },
        roomCO: {
          buildCO: null,
          buildId: 1,
          cleanOrderCO: null,
          createdAt: "2025-02-03 21:34:28",
          deleted: 1,
          deviceId: 14,
          floorCO: null,
          floorId: 1,
          id: 9,
          intro: "",
          liveOrderCO: null,
          name: "",
          nickNum: "8109",
          num: "109",
          status: 1,
          storeCO: null,
          storeId: 100000000001,
          typeCO: null,
          typeId: 1,
          updatedAt: "2025-03-04 19:18:51",
          deviceLockCO: {
            active: false,
            activeStatus: "ffff",
            bind: false,
            broadcast: "ffffffaa8970f307cbf4b5520000D9AF54EF7656",
            createdAt: "2025-03-14 17:07:03",
            createdBy: 18,
            createdPhone: null,
            deleted: 1,
            firmwareVersion: "89",
            firstImportAt: "2025-03-14 17:07:03",
            firstImportBy: 18,
            hardwareVersion: "aa",
            id: 14,
            lastImportAt: "2025-04-20 09:54:04",
            lastImportBy: 18,
            powerStatus: "f3",
            protocolVersion: "ff",
            roomCO: null,
            seq: "000000",
            storeId: 100000000001,
            type: "05",
            updatedAt: "2025-05-08 14:25:33",
            updatedBy: 18,
            updatedPhone: null,
            uuid: "D9AF54EF7655",
            version: "ffaa89",
          }
          
        },
        storeCO: {
          buildCOList: null,
          code: "DA0CD9BC04FF",
          createdAt: "2025-02-03 21:33:03",
          deleted: 1,
          id: 100000000001,
          intro: "测试门店01",
          mobile: "13111111111",
          name: "测试门店01",
          status: 1,
          updatedAt: "2025-03-30 11:56:26",
        }
      }
   */
  /**
   * 页面的初始数据
   */
  data: {
    messageCount:0,
    hotelId:null,
    storeContactPhone:'',
    blueStatus:false,
    // hotelList: ["亚朵酒店", "翼枫酒店","汉庭酒店","7天酒店"],
    isLogin: false,
    storeList: [],
    selectedStore: {
      id: 0,
      name: '',
      intro: ''
    },
    device:{},
    //orderList:[],

    orderList: [

     //  {"storeCO":{"id": 2,"name":"华夏酒店"},"roomCO":{"nickNum":"1207","deviceLockCO":{"id":22806203574213,"uuid":"CF8763D80E30","powerLevel":80,"hardwareVersion":"04"}},"liveOutAt":"2025-10-31 14:00"}//,


      // {
      //   "storeCO": {
      //     "id": 2,
      //     "name": "华夏酒店"
      //   },
      //   "roomCO": {
      //     "nickNum": "1205",
      //     "deviceLockCO": {
      //       "id": 22819444013381,
      //       "uuid": "CCE555AAF091",
      //       "powerLevel": 80,
      //       "hardwareVersion": "04"
      //     }
      //   },
      //   "liveOutAt": "2025-10-31 14:00"
      // }
    ],

    selectedOrderIndex: 0,
    selectedOrder: null,
    advertiseList:[],
    selectedOrderData:{},

    oneRows1:[],
    towRows1:[],
    oneRows: [{
        code: "entranceDoor",
        name: "门禁",
        icon: '/images/ic_gate_door.png',
        type:'entranceDoor'
      },
      { 
        code: "elevatorControl",
        name: "乘梯", 
        icon: '/images/ic_elevator.png',
        type:'elevator'
      }
    ], 

    towRows: [{
        code: "other",
        name: "健身房",
        icon: '/images/ic_gym.png',
        type:'fitness'
      },
      {
        code: "other",
        name: "洗衣房",
        icon: '/images/ic_laundry_room.png',
        type:'laundry'
      },
      {
        code: "other",
        name: "续房",
        icon: '/images/ic_toilet.png'
      }
    ],
    // 合并所有功能键为9宫格布局（每行4个）
    functionGrid: [],
    screenWidth: 300,
    safeHeight: 300,
    timer: null,
  },

  callPhone(phone) {
    wx.makePhoneCall({
      phoneNumber: this.data.storeContactPhone // 要拨打的电话号码
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    // let islogin = Net.checkLogin()
    let islogin = true

    // 初始化功能键网格数组（每行4个）
    const functionGrid = [
      ...this.data.oneRows,
      ...this.data.towRows,
      { code: "wifi", name: "WI-FI", icon: '/images/ic_wifi.png', type: 'wifi' },
      { code: "coupon", name: "权益券", icon: '/images/ic_interests.png', type: 'coupon' },
      { code: "service", name: "住中服务", icon: '/images/ic_service.png', type: 'service' },
      { code: "deliver", name: "送物", icon: '/images/ic_delivering.png', type: 'deliver' },
      { code: "more", name: "更多", icon: '/images/ic_more.png', type: 'more' },
      { code: "review", name: "评价", icon: '/images/ic_evaluation.png', type: 'review' },
      { code: "mine", name: "我的", icon: '/images/ic_mine.png', type: 'mine' }
    ]


    this.setData({
      screenWidth: windWidth,
      safeHeight: height,
      isLogin: islogin,
      functionGrid:functionGrid
    })

    


    this.getRoomOrders()

    var self = this;

    const storeList = wx.getStorageSync('storeList') || [];
    const device=wx.getStorageSync('device')
    if (storeList.length > 0 && device.length >1) {
      const firstItem = storeList[0];
      
      self.setData({
        storeContactPhone: firstItem.store.contactPhone,
      })
    }


    //蓝牙连接
    // BlueTooth.addNotifiction(this.notifiction, this);
    // this.openBluetoothAdapter()

    
    let intervalID = setInterval(function() {
      const connectState=wx.getStorageSync('connectState')
      const blueStatus=wx.getStorageSync('blueStatus')
     
      self.setData({
        connectState:connectState,
        blueStatus:blueStatus
      })
      }, 100);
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

    this.setLinkTimeout()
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
      console.log('lock.uuid', lock)
      if (res.listemData.mac === lock) {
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

      wx.setStorageSync('bleDevice', device)
      wx.setStorageSync('connectState', 2)

      /// 连接成功
      self.setData({
        connectState: 2
      })

      /// 上报广播数据
      //self.reportBroadcast(result.listemData.value)
      console.log(self.data.device)
      setTimeout(() => {
        //self.lockCommand("A0")//对时
      }, 500)

      setTimeout(() => {
        // self.lockCommand('A4') //开锁

        //self.lockCommand('A2')
      }, 500)
      wx.hideLoading()
      wx.hideNavigationBarLoading()
      wx.showToast({
        title: '连接成功',
      })

      // const blueStatus=wx.getStorageSync('blueStatus')
      wx.setStorageSync('blueStatus', true)
      self.setData({
        blueStatus: true
      })
    })
  },

   /// 停止连接计时
   stopTimeout() {
    clearTimeout(this.data.linkTimer)
    this.data.linkTimer = null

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

      wx.setStorageSync('connectState', 1)
      this.setData({
        connectState: 1,
        currentPage: 1,
        blueStatus:false,
        
      })
      wx.hideLoading()
    }, 7500)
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
    //let islogin = Net.checkLogin()
    if(wx.getStorageSync('isLogin')===''){
      wx.showModal({
        title: '提示',
        content: '请登录',
        complete: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login',
            })
          }
        }
      })
    }else{

      this.timer = setInterval(() => {
        console.log('每 3 秒执行一次')
        // TODO：你的逻辑

        this.getMessageNumber();
        this.getHotelList()
      }, 1000000)


    wx.setStorageSync('selectedOrderIndex', 0)

    this.initOrderData()

    
    }

    this.getAdvertiseList()
    
  },

  //测试NFC
  devTest(){
    wx.navigateTo({
      url: '/pages/devTest1/index',
    })
  },

  //测试核销
  scanVerification(){

    wx.navigateTo({
      url: '/pages/devQrCode/index',
    })


    // wx.scanCode({
    //   onlyFromCamera: false, // true：只允许相机扫码，false：相机+相册
    //   scanType: ['qrCode', 'barCode'], // 二维码 + 条形码
    //   success(res) {
    //     console.log('扫码成功：', res)
    //     /*
    //       res.result     // 扫码内容
    //       res.scanType   // 扫码类型
    //       res.charSet    // 字符集
    //       res.path       // 小程序码时才有
    //     */
    //     wx.showToast({
    //       title: '扫码成功',
    //       icon: 'success'
    //     })
    //   },
    //   fail(err) {
    //     console.log('扫码失败：', err)
    //     wx.showToast({
    //       title: '已取消',
    //       icon: 'none'
    //     })
    //   }
    // })

  },

  onShareAppMessage() {
    return {
      title: '智能开门 ',
      path: '/pages/main/main',
    }
  },

  onShareTimeline() {
    return {
      title: '智能开门',
      query: 'from=timeline',
      imageUrl: '/assets/share_timeline.png'
    }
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

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.getRoomOrders()
    this.getHotelProperty()
  },

  /// 初始化酒店数据
  initStoreData() {
    if (this.data.isLogin === false) {
      return
    }
    if (this.data.storeList.length === 0) {
      return
    }
    var selectedStore = wx.getStorageSync('selectedStore')
    console.log(selectedStore)
    if (selectedStore === null || selectedStore.length === 0) {
      /// 历史存储是空，将第一个设置为默认酒店
      wx.setStorageSync('selectedStore', this.data.storeList[0])
      selectedStore = this.data.storeList[0]
    }
    /// 查找ID 一样的酒店
    const result = Array.deepFilter(this.data.storeList, store =>
      store.id === selectedStore.id
    );
    if (result === null) {
      /// 未查到与当前酒店列表一样的酒店
      selectedStore = this.data.storeList[0]
    }

    console.log("******** 当前选择的酒店：" + selectedStore.name)
    if (selectedStore.id != this.data.selectedStore.id) {
      /// 切换酒店
      this.setData({
        selectedStore: selectedStore
      })
      this.getRoomOrders()
      this.getHotelProperty()
    } else {
      this.setData({
        selectedStore: selectedStore
      })
    }

  },

 

  /// 初始化订单数据
  initOrderData() {
    if (this.data.isLogin === false) {
      return
    }
    var orderIndex = wx.getStorageSync('selectedOrderIndex')
    if (orderIndex === null || orderIndex.length === 0) {
      /// 历史存储订单为空，将第一个订单设置为默认订单
      wx.setStorageSync('selectedOrderIndex', 0)
    }
    if (orderIndex >= this.data.orderList.length) {
      orderIndex = 0
      wx.setStorageSync('selectedOrderIndex', 0)
    }
    if (this.data.orderList.length > 0) {
      console.log(this.data.orderList)
      console.log('orderIndex', orderIndex)
      this.setData({
        selectedOrderIndex: orderIndex,
        selectedOrder: this.data.orderList[orderIndex]
      })
    }
  },
  /// 切换房间
  hotelChanage(e) {
    console.log(e)
    const index = e.detail.current
    const hotel = this.data.orderList[index]
    console.log(hotel)
    this.setData({
      selectedOrderIndex: index,
      selectedOrder: hotel
    })
    wx.setStorageSync('selectedOrderIndex', index)
    wx.setStorageSync('selectedOrderData', hotel)
  },

  /// 获取酒店列表
  getHotelList() {
    if (this.data.isLogin === false) {
      return
    }
    var self = this
    console.log("获取酒店列表")

    const param = { 
      phone: wx.getStorageSync('phone')
    }

    Net.requestP("api/lock/list", param, true, function (result) {
      console.log("api/lock/list")
      console.log(result.data)
      

      wx.setStorageSync('selectedOrderData', result.data[0])
      wx.setStorageSync('storeList', result.data)
      wx.setStorageSync('userInfo', result.data)
      self.initStoreData()

      console.log("------------------------------------------------进来load")
    console.log(self.data.functionGrid)

    
    console.log(result.data[0])
    //这里根据后台配置的信息，控制是否显示门禁、电梯、健身房、洗衣房
    const newTowRows = self.data.functionGrid.filter(item => {
      // 当 laundrySwitch = 0 时，移除 laundry
      if (item.type === 'entranceDoor' && result.data[0].store.isEntranceGuard === 0) {
        return false
      }
      if (item.type === 'elevator' && result.data[0].store.isElevator === 0) {
        return false
      }

      if (item.type === 'fitness' && result.data[0].store.isFitness === 0) {
        return false
      }

      if (item.type === 'laundry' && result.data[0].store.isLaundry === 0) {
        return false
      }
      return true
    })

    self.setData({
      orderList: result.data,
      selectedOrderData:result.data[0],
      functionGrid:newTowRows
    })

    console.log(newTowRows)

      /// 获取酒店订单列表
      //self.getRoomOrders()
      //self.getHotelProperty()
    })
  },
  /// 获取房间列表
  getRoomOrders() {

console.log('下拉刷新');
this.getHotelList()

/*
    if (this.data.isLogin === false) {
      return
    }
    if (this.data.selectedStore.id === 0) {
      return
    }*/
    var self = this

    /*
    Net.requestP("room/live/order/page", {
      page: '1',
      size: 100,
      status: 1,
      storeId: this.data.selectedStore.id
    }, true, function (result) {
      // console.log("结果")
      // console.log(result)

      if (self.data.selectedOrderIndex >= result.list.length) {
        self.data.selectedOrderIndex = 0
      }
      self.setData({
        orderList: result.list,
      })
      self.initOrderData()
      wx.setStorageSync('orderList', result.list)
      wx.stopPullDownRefresh()
    })

*/






// Net.requestP("guest/guestLocks", {
 
//   phone: this.data.selectedStore.id
// }, true, function (result) {
//   // console.log("结果")
//    console.log('guestLocks',result)

//   if (self.data.selectedOrderIndex >= result.length) {
//     self.data.selectedOrderIndex = 0
//   }
//   self.setData({
//     orderList: result,
//   })
//   self.initOrderData()
//   wx.setStorageSync('orderList', result)
//   wx.stopPullDownRefresh()
// })














  },

  /// 获取酒店物业
  getHotelProperty() {
    if (this.data.isLogin === false) {
      return
    }
    if (this.data.selectedStore.id === 0) {
      return
    }
    var self = this
    Net.requestP("store/nav", {
      id: this.data.selectedStore.id
    }, true, function (result) {
      // console.log("结果")
      console.log(result)
      self.data.oneRows = []
      self.data.towRows = []
      for (let index = 0; index < result.length; index++) {
        const element = result[index];
        if (element.code === "entranceDoor") {
          element.icon = "/images/ic_gate_door.png"
          self.data.oneRows.push(element)
        } else if (element.code === "elevatorControl") {
          element.icon = "/images/ic_elevator.png"
          self.data.oneRows.push(element)
        } else {
          element.icon = "/images/ic_gym.png"
          self.data.towRows.push(element)
        }

      }
      self.setData({
        oneRows: self.data.oneRows,
        towRows: self.data.towRows
      })
      wx.stopPullDownRefresh()
    })
  },

  /// 点击酒店列表
  onHotelList() {
    console.log('点击了')
    wx.navigateTo({
      url: '/pages/HotelList/HotelList',
    })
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
      return false
    }
    if (expireStamp > currentStamp) {
      return true
    } else {
      return false
    }
  },
  onLogin: function () {
    wx.navigateTo({
      url: '/pages/login/login',
    })
  },
  /// 点击开锁
  onOpenLock: function (event) {
    var itemId = event.currentTarget.dataset.id;
    const device=event.currentTarget.dataset.device;
    const storeId=event.currentTarget.dataset.code;
    console.log(itemId)

    wx.setStorageSync('device', device)
    wx.setStorageSync('deviceId', itemId)
    wx.setStorageSync('storeId', storeId)
    wx.setStorageSync('selectedOrder', this.data.selectedOrder)
    wx.navigateTo({
      url: '/pages/Lock/Lock?deviceId='+itemId,
    })
  },

  onMessage(){
    wx.navigateTo({
      url: '/pages/message/index',
    })
  },

  /// 点击公共
  onPublic: function (e) {
    const row = e.currentTarget.dataset.row
    console.log(row)
    wx.setStorageSync('publicDevice', row)
    wx.navigateTo({
      url: '/pages/subPage/publicPage/publicPage',
    })
  },
  /// 网格项点击处理
  onGridItemTap: function (e) {
    const item = e.currentTarget.dataset.item
    console.log('grid item:', item)
    
    // 根据type调用不同的方法
    if (item.type) {
      switch (item.type) {
        case 'wifi':
          this.wifiPage()
          break
        case 'coupon':
          this.couponPage()
          break
        case 'service':
          this.servicePage()
          break
        case 'deliver':
          this.deliverPage()
          break
        case 'more':
          this.morePage()
          break
        case 'review':
          this.reviewPage()
          break
        case 'mine':
          this.minePage()
          break
        case 'entranceDoor':
          this.entranceDoor();
          break;
        case 'elevator':
          this.elevator();
          break;
        case 'laundry':
          this.laundry();
          break;
        case 'fitness':
          this.fitness();
          break;
        default:
          break
      }
    } else {
      // 处理oneRows和towRows中的项目（门禁、乘梯、健身房等）
      wx.setStorageSync('publicDevice', item)
      wx.navigateTo({
        url: '/pages/subPage/publicPage/publicPage',
      })
    }
  },
  /// WIFi模块
  wifiPage() {
    wx.navigateTo({
      url: '/pages/wifiPage/wifiPage',
    })
  },
  /// 权益券模块
  couponPage() {
    wx.navigateTo({
      url: '/pages/coupon/coupon',
    })
  },
  /// 住中服务
  servicePage() {
    wx.navigateTo({
      url: '/pages/servicePage/servicePage',
    })
  },
  /// 送物模块
  deliverPage() {
    // wx.showToast({
    //   title: '待开发',
    //   icon: 'none'
    // })
    // return
    // wx.navigateTo({
    //   url: '/pages/deliverItems/index',
    // })

    wx.navigateTo({
      url: '/pages/deliverItems/index',
    })
  },
  /// 评价模块
  reviewPage() {
    wx.navigateTo({
      url: '/pages/reviewPage/reviewPage',
    })
  },

  //洗衣服
  laundry(){
    if (this.data.isLogin === false) {
      this.onLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/laundry/index',
    })
  },

  //乘梯
  elevator(){
    if (this.data.isLogin === false) {
      this.onLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/elevator/index',
    })
  },
  //健身房
  fitness(){
    if (this.data.isLogin === false) {
      this.onLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/fitness/index',
    })
  },
  //门禁
  entranceDoor(){
    if (this.data.isLogin === false) {
      this.onLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/entranceGuard/index',
    })
  },
  /// 我的模块
  minePage() {
    if (this.data.isLogin === false) {
      this.onLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/minePage/minePage',
    })
  },
  /// 更多模块
  morePage() {
    wx.navigateTo({
      url: '/pages/morePage/morePage',
    })
  },

  onCustomer() {
    if (this.data.isLogin === false) {
      this.onLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/subPage/popupPage/popupPage',
    })
    // wx.navigateTo({
    //   url: '/pages/subPage/dithering/dithering',
    // })
  },

  /// 查看酒店信息
  onLookStoreInfo() {
    // wx.showToast({
    //   title: '待开发',
    //   icon: 'none'
    // })
    // return
    // wx.navigateTo({
    //   url: '/pages/subPage/hotelIndo/hotelInfo',
    // })

    wx.makePhoneCall({
      phoneNumber: this.storeContactPhone // 要拨打的电话号码
    });
  },

  getAdvertiseList(){
    console.log("进来了")


    const selectedOrder=wx.getStorageSync('selectedOrderData')
    console.log(selectedOrder)
    var self = this
    var param = {}

    if(selectedOrder){
      param = {
        hotelId: selectedOrder.store.id,
      }
    }else{
      param = {
        hotelId: null
      }
    }
   Net.requestP("api/advertise/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        self.setData({
          advertiseList: result.data
        })
          
      }
   })


  },


  getMessageNumber(){
    console.log("进来了")

    const isLogin=wx.getStorageSync('isLogin')
    if(isLogin){
        console.log("登录啦")
    }else{
      console.log("没有登录")
    }

    var self = this
    var param = {}

    param = {
      phone: wx.getStorageSync('phone')
    }
   Net.requestP("api/message/count", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        self.setData({
          messageCount: result.data
        })
          
      }
   })


  },


})