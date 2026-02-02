// pages/subPage/bleGuide/bleGuide.js
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    guides:[
      {
        title: '第一步',
        subtitle: '打开手机系统蓝牙',
        icon: '/images/ic_ble_guide_1.png'
      },
      {
        title: '第二步',
        subtitle: '点击小程序上方更多按钮',
        icon: '/images/ic_ble_guide_2.png'
      },
      {
        title: '第三步',
        subtitle: '点击弹窗内设置按钮',
        icon: '/images/ic_ble_guide_3.png'
      },
      {
        title: '第四步',
        subtitle: '选择蓝牙列表，授权小程序使用蓝牙',
        icon: '/images/ic_ble_guide_4.png'
      }
      
    ],
    safeHeight: 300
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    this.setData({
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