// pages/subPage/continuePage/continuePage.js
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    remark: '',
    showModal: false,
    time: '2025-05-09 16:46',
    date: new Date().toISOString().slice(0, 10), // 初始化日期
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

  onTimeChange(e) {
    console.log(e.detail.value)
    this.setData({
      time: e.detail.value.formatted1
    })
  },
})