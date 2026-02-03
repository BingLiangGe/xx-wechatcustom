// pages/subPage/wifiPage/wifiPage.js
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    wifiName:'',
    wifiPwd:'',
    startError: '',//初始化错误提示
    wifiListError: false, //wifi列表错误显示开关
    wifiListErrorInfo: '',//wifi列表错误详细
    system: '', //版本号
    platform: '', //系统 android
    ssid: 'freego-5G',//wifi帐号(必填)
    pass: 'wangjile',//无线网密码(必填)
    bssid: '',//设备号 自动获取
    endError: '',//连接最后的提示
    screenWidth: 300,
    safeHeight: 300,
    storeList:[],
    charList:[],
    selectedOrderData:{}
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    const width = app.getSafeWidth()

    var storeList= wx.getStorageSync('userInfo');

    //这里判断酒店是否有配置wifi ，如果有，就优先用酒店的配置，如果没有，就取房间的wifi 字段，还是没有的话，就显示未配置wifi信息
    const selectedOrderData = wx.getStorageSync('selectedOrderData') || '';
    
    if(selectedOrderData !=''){

      console.log(selectedOrderData.store.wifiPWD)

      if(selectedOrderData.store.wifiPWD === null || selectedOrderData.store.wifiName=== null){

        if(selectedOrderData.room.wifiName === null || selectedOrderData.room.wifiPwd=== null){

        }else{
          this.setData({
            wifiName:  selectedOrderData.store.wifiName,
            wifiPwd:selectedOrderData.store.wifiPWD,
            charList: selectedOrderData.store.wifiPWD.split('')
          })
        }
      }else{

        this.setData({
          wifiName:  selectedOrderData.store.wifiName,
          wifiPwd:selectedOrderData.store.wifiPWD,
          charList: selectedOrderData.store.wifiPWD.split('')
        })
      }

      this.setData({
        selectedOrderData:  selectedOrderData,
        screenWidth:  width,
        safeHeight: height,
        storeList:storeList
      })
    }

   


  },

  connectWifiFun(){
    var _this = this;
    //检测手机型号
    wx.getSystemInfo({
      success: function (res) {
        var system = '';
        if (res.platform == 'android') system = parseInt(res.system.substr(8));
        if (res.platform == 'ios') system = parseInt(res.system.substr(4));
        if (res.platform == 'android' && system < 6) {
          _this.setData({ startError: '手机版本暂时不支持' }); return
        }
        if (res.platform == 'ios' && system < 11) {
          _this.setData({ startError: '手机版本暂时不支持' }); return
        }
        _this.setData({ platform: res.platform });
        //初始化 Wi-Fi 模块
        _this.startWifi(_this);
      }
    })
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
  copyPassword(e) {
    // wx.showToast({
    //   title: '密码已复制到粘贴板',
    // })

    let wifiPwd = parseInt(e.currentTarget.dataset.id)
    console.log(wifiPwd)
    //var that = this;
    wx.setClipboardData({
      //准备复制的数据
      data: wifiPwd+'',
      success: function (res) {
        wx.showToast({
          title: '密码已复制到粘贴板',
        });
      }
    });


  },

  //初始化 Wi-Fi 模块。
  startWifi: function (_this) {
    wx.startWifi({
      success: function () {
        _this.getList(_this);
      },
      fail: function (res) {
        _this.setData({ startError: res.errMsg });
      }
    })
  },
  getList: function (_this) {
    //安卓执行方法
    if (_this.data.platform == 'android') {
      //请求获取 Wi-Fi 列表
      wx.getWifiList({
        success: function (res) {
          //安卓执行方法
          _this.AndroidList(_this);
        },
        fail: function (res) {
          _this.setData({ wifiListError: true });
          _this.setData({ wifiListErrorInfo: res.errMsg });
        }
      })
    }
    //IOS执行方法
    if (_this.data.platform == 'ios') {
      _this.IosList(_this);
    }

  },
  AndroidList: function (_this) {
    //监听获取到 Wi-Fi 列表数据
    wx.onGetWifiList(function (res) { //获取列表
      if (res.wifiList.length) {
        // _this.setData({
        //   wifiList: res.wifiList
        // });
        //循环找出信号最好的那一个(wifi存在多个)
        var ssid = _this.data.ssid;
        var signalStrength = 0;
        var bssid = '';
        for (var i = 0; i < res.wifiList.length; i++) {
          if (res.wifiList[i]['SSID'] == ssid && res.wifiList[i]['signalStrength'] > signalStrength) {
            bssid = res.wifiList[i]['BSSID'];
            signalStrength = res.wifiList[i]['signalStrength'];
          }
        }
        if (!signalStrength) {
          _this.setData({ wifiListError: true });
          _this.setData({ wifiListErrorInfo: '未查询到设置的wifi' });
          return
        }
        _this.setData({ bssid: bssid });
        //执行连接方法
        //连接wifi
        _this.Connected(_this);
      } else {
        _this.setData({ wifiListError: true });
        _this.setData({ wifiListErrorInfo: '未查询到设置的wifi' });
      }
    })
  },
  IosList: function (_this) {
    _this.setData({ wifiListError: true });
    _this.setData({ wifiListErrorInfo: 'IOS暂不支持' });
  },//连接wifi
  Connected: function (_this) {
    wx.connectWifi({
      SSID: _this.data.ssid,
      BSSID: _this.data.bssid,
      password: _this.data.pass,
      success: function (res) {
        _this.setData({ endError: 'wifi连接成功' });
      },
      fail: function (res) {
        _this.setData({ endError: res.errMsg });
      }
    })
  }


})