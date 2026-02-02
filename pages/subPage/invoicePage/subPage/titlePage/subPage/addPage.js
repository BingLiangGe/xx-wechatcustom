var Net = require('../../../../.././../utils/config/network');


const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    name:'',
    taxNumber:'',
    address:'',
    companyPhone:'',
    bankName:'',
    bankCardNumber:''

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
  },

  handleNameValue:function(e){
    this.setData({
      name: e.detail.value
    });
  },

  handleTaxNumberValue:function(e){
    this.setData({
      taxNumber: e.detail.value
    });
  },
  handleAddressValue:function(e){
    this.setData({
      address: e.detail.value
    });
  },
  handleCompanyPhoneValue:function(e){
    this.setData({
      companyPhone: e.detail.value
    });
  },
  handleBankNameValue:function(e){
    this.setData({
      bankName: e.detail.value
    });
  },
  handleBankCardNumberValue:function(e){
    this.setData({
      bankCardNumber: e.detail.value
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  //保存
  onSubmitTap(){
    var self = this
    const param = {
      phone:  wx.getStorageSync('phone'),
      name: self.data.name,
      taxNumber:self.data.taxNumber,
      address:self.data.address,
      companyPhone:self.data.companyPhone,
      bankName: self.data.bankName,
      bankCardNumber:self.data.bankCardNumber

    }

    Net.requestP("api/bill/company/add", param, false, function (result) {
        console.log(result);

        if(result.code==200){

          // wx.showToast({
          //   title: '添加成功',
          // })

          
          setTimeout(() => {
            wx.showToast({
              title: '添加成功',
              icon: 'success'
            })
        }, 1000)

          wx.navigateBack({
            delta: 1 // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
          });

        }
    }) 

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