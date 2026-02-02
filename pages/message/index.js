// pages/message/index.js
var Net = require('../../utils/config/network');
const app = getApp()


Page({

  /**
   * 页面的初始数据
   */
  data: {
    list: [
      {
        id: 1,
        name: '张三',
        desc: '你好，请问这个项目什么时候可以交付？',
        time: '2026-01-29 09:42:00',
        unread: 3,
        avatar: '/images/mesico.png'
      },
      {
        id: 2,
        name: '系统通知',
        desc: '您的项目已通过审核，请及时查看详情。',
        time: '昨天',
        unread: 1,
        avatar: '/images/mesico.png'
      },
      {
        id: 3,
        name: '产品研发群',
        desc: '李四：下周一上午10点进行需求评审会议，请...',
        time: '昨天',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 4,
        name: '王芳',
        desc: '周末一起去看电影吗？新上映的那部好像很不错...',
        time: '08-15',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      {
        id: 5,
        name: '服务提醒11',
        desc: '您的会员即将到期，续费可享受8折优惠。',
        time: '08-12',
        unread: 0,
        avatar: '/images/mesico.png'
      },
      
    ],
    safeHeight:0,
    screenHeight: 0,
    windowHeight: 0,
    safeBottom: 0,
    messageList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    const info = wx.getWindowInfo()

    this.setData({
      safeBottom: info.screenHeight - info.safeArea.bottom,
      screenHeight: info.screenHeight,
      windowHeight: info.windowHeight
      
    })

    console.log(this.data.screenHeight)
    console.log(this.data.windowHeight)
    console.log(this.data.safeBottom)

  },



  getMessageList(){
    console.log("进来了")


    var self = this
    var param = {}

    param = {
      phone: wx.getStorageSync('phone')
    }
   Net.requestP("api/message/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        self.setData({
          messageList: result.data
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

      this.getMessageList();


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