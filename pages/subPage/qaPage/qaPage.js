// pages/subPage/qaPage/qaPage.js
var Net = require('../../../utils/config/network');

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    contents: [
      {
        title: '门锁为什么打不开？',
        value: '亚朵酒店（Atour Hotel）是中国知名的中高端连锁酒店品牌，成立于2013年，以“人文、温暖、有趣”为核心理念，主打差异化体验。\n 亚朵以 “阅读” 和 “属地摄影” 为主题，每家酒店都设有 7×24 小时阅读会友书吧 “竹居”，提供免费借阅和异地还书服务，大堂也有书墙或书柜供客人随手取阅1。酒店内展示的属地摄影作品，能让顾客了解当地历史文化1。在服务方面，亚朵员工把顾客当朋友，每位员工有 300 元授权可即时解决顾客突发状况1。同时，亚朵还升级了 “安心工程”，使用一次性抹布清洁房间，并用红外线探测保证房间无偷窥摄像头，为顾客提供全方位安心服务1。此外，亚朵集团旗下拥有 A.T.HOUSE、萨和酒店等六大住宿品牌，'
      },
      {
        title: '蓝牙连接为什么失败？',
        value: '亚朵酒店（Atour Hotel）是中国知名的中高端连锁酒店品牌，成立于2013年，以“人文、温暖、有趣”为核心理念，主打差异化体验。\n 亚朵以 “阅读” 和 “属地摄影” 为主题，每家酒店都设有 7×24 小时阅读会友书吧 “竹居”，提供免费借阅和异地还书服务，大堂也有书墙或书柜供客人随手取阅1。酒店内展示的属地摄影作品，能让顾客了解当地历史文化1。在服务方面，亚朵员工把顾客当朋友，每位员工有 300 元授权可即时解决顾客突发状况1。同时，亚朵还升级了 “安心工程”，使用一次性抹布清洁房间，并用红外线探测保证房间无偷窥摄像头，为顾客提供全方位安心服务1。此外，亚朵集团旗下拥有 A.T.HOUSE、萨和酒店等六大住宿品牌，'
      }
    ],
    selectedOrderData:{},
    helpList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    const width = app.getSafeWidth()
    this.setData({
      screenWidth:  width,
      safeHeight: height
    })

    const selectedOrderData = wx.getStorageSync('selectedOrderData') || '';
    if(selectedOrderData !=''){
      this.setData({
        selectedOrderData:  selectedOrderData
      })
    }

    this.getHotelHelpList();

  },


  getHotelHelpList(){
    var self = this

    const selectedOrderData=wx.getStorageSync('selectedOrderData');
    
    const param = {
      hotelId:  selectedOrderData.store.id
    }

   Net.requestP("api/hotel/help/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
      self.setData ({
        helpList: result.data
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