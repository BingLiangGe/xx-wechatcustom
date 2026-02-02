// pages/subPage/invoicePage/subPage/emailPage/emailPage.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    email: ''
  },

  handleEmailValue:function(e){
    this.setData({
      email: e.detail.value
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    var billEmail=wx.getStorageSync('billEmail')
    if(billEmail){
      this.setData({
        email:billEmail
      })
    }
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

  markInput: function (e) {
    this.data.email = e.detail.value
  },

  //确定按钮
  onSubmitTap: function() {

    console.log(this.data.email)

    wx.setStorageSync('billEmail', this.data.email)

    setTimeout(() => {
      // wx.showToast({
      //   title: '成功',
      //   icon: 'success'
      // })
  }, 1000)

    wx.navigateBack({
      delta: 1 // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  }
})