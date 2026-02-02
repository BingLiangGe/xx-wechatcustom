// pages/subPage/companionPage/companionPage.js
var Net = require('../../../utils/config/network');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    iphoneNumber: '',
    userInfo: {iphoneNumber: ''},
    commonPersonList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     var phone = wx.getStorageSync('phone')
    // console.log(userInfo)
    // if (userInfo != null) {
    //   this.setData({
    //     userInfo: userInfo,
    //     iphoneNumber: this.formatPhoneNumber(userInfo.phone)
    //   })
    // }

    this.getCommonPersonList();
  },

  getCommonPersonList(){
    var self = this
    
    const param = {
      phone:  wx.getStorageSync('phone'),
    }

   Net.requestP("api/common/person/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
        
      self.setData ({
        commonPersonList: result.data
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

  },
  ///  保留前3位和后4位，中间替换为****
  formatPhoneNumber(phone) {
    // 保留前3位和后4位，中间替换为****
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  },
})