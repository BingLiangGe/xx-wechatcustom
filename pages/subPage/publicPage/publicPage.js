// pages/subPage/publicPage/publicPage.js
var Net = require('../../../utils/config/network');
var NFC = require('../../../utils/nfc/nfc');

const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {

    activeTab: "used",
    list: [
      {
        id: 1,
        title: '7折优惠券',
        start: '2025-04-01',
        end: '2025-04-20'
      },
      {
        id: 2,
        title: '￥100抵扣券',
        start: '2025-04-20',
        end: '2025-04-30'
      }
    ],
    extensionRoomList:[],
    status:0,
    type:1
  },

  //查看明细
  details: function (e) {
    console.log(e)
    var id = parseInt(e.currentTarget.dataset.id)
    console.log(id)


    const extensionRoom = this.data.extensionRoomList.find(v => v.id === id);
    wx.setStorageSync('extensionRoom', extensionRoom)

    wx.navigateTo({
      url: '/pages/subPage/publicPage/details',
    })
    console.log(extensionRoom)
  },

  activeTab2(){
    var self = this
    self.setData ({
      activeTab: "unused",
      status:1
    })

    this.getExtensionRoomList();
  },



  activeTab1(){
    var self = this
    self.setData ({
      activeTab: "used",
      status:0
    })

    this.getExtensionRoomList();
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()-150
    const width = app.getSafeWidth()
    this.setData({
      screenWidth:  width,
      safeHeight: height
    })

    this.getExtensionRoomList();

    var self = this
    NFC.initNFC(function () {
      self.writeCard()
    })

  },

  // 制卡
  extensionCard(){
    // 请求后台接口，制卡

    var self = this
    // NFC.initNFC(function () {
    //   self.weiteFCardV2()
    // })


    //这里去请求后台，拿到指令，扇区，密码

    Net.requestP("api/extension/room/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){
        
          console.log(result.data.cmd)
          console.log(result.data.sector)
          console.log(result.data.sectorPassword)

          var cmd=result.data.cmd;
          var sector=result.data.sector;
          var sectorPassword=result.data.sectorPassword;

          NFC.weiteFCardV2(sector,0, '',cmd,sectorPassword,function() {
            wx.showToast({
              title: '续卡成功',
            })
          })
      }
   })

    // NFC.weiteFCardV2(5,0, '','A4000152698D8880000000698BEA1A040F27B91D','123456',function() {
    //   wx.showToast({
    //     title: '续卡成功',
    //   })
    // })
    
  },

  extensionRoom(){



    const storeList = wx.getStorageSync('storeList') || [];
    if(storeList.length==0){
      wx.showModal({
        title: '提示',
        content: '该功能需要先登录后才能访问',
        complete: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login',
            })
          }
        }
      })
      return
    }

    wx.navigateTo({
      url: '/pages/subPage/extensionRoom/extensionRoom',
    })
  },


  getExtensionRoomList(){
    var self = this
    const param = {
      submitPhone:  wx.getStorageSync('phone'),
      status:this.data.status,
      type:this.data.type
    }

   Net.requestP("api/extension/room/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){
        
      self.setData ({
        extensionRoomList: result.data
      })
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
    NFC.onUnload()
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})