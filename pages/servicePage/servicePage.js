// pages/subPage/servicePage/servicePage.js

var Net = require('../../utils/config/network');
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isLogin: false,
    services: [
      {
        icon:'/images/ic_service_nfc.png',
        name:'需要换房',
        type: 'replace'
      },
     
      {
        icon:'/images/ic_service_cleaning.png',
        name:'预约清洁',
        type:'cleaning'
      },
       {
      icon:'/images/ic_service_invoice.png',
      name:'开发票',
      type:'invoice'
    },
    ],

    // {
    //   icon:'/images/ic_service_continue.png',
    //   name:'预约续住',
    //   type: 'continue'
    // },
    // {
    //   icon:'/images/ic_service_checkout.png',
    //   name:'预约退房',
    //   type: 'checkout'
    // },
    // {
    //   icon:'/images/ic_service_invoice.png',
    //   name:'开发票',
    //   type:'invoice'
    // },
    // {
    //   icon:'/images/ic_service_departure.png',
    //   name:'确认离店',
    //   type:'departure'
    // },

    showModal: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    const width = app.getSafeWidth()
    let islogin = Net.checkLogin()
    this.setData({
      screenWidth:  width,
      safeHeight: height,
      islogin: islogin
      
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
   * 点击服务
   * @param {*} e 
   */
  onTapService: function (e) {
    // if (this.data.isLogin === false) {
    //   wx.showModal({
    //     title: '提示',
    //     content: '该功能需要先登录后才能访问',
    //     complete: (res) => {
    //       if (res.confirm) {
    //         wx.navigateTo({
    //           url: '/pages/login/login',
    //         })
    //       }
    //     }
    //   })
    //   return
    // }
    const service = e.currentTarget.dataset.service
    if (service.type === 'replace') {
      wx.navigateTo({
        url: '/pages/subPage/replacePage/replaceList',
      })
    } else if (service.type === 'continue') {
      wx.navigateTo({
        url: '/pages/subPage/continuePage/continuePage',
      })
    } else if (service.type === 'cleaning') {
      // wx.navigateTo({
      //   url: '/pages/subPage/cleaningPage/cleaningPage',
      // })

      wx.navigateTo({
        url: '/pages/subPage/cleaningPage/cleanList/index',
      })
    } else if (service.type === 'checkout') {
      wx.navigateTo({
        url: '/pages/subPage/checkoutPage/checkoutPage',
      })
    } else if (service.type === 'invoice') {
      // wx.navigateTo({
      //   url: '/pages/subPage/invoicePage/invoicePage',
      // })

      wx.navigateTo({
        url: '/pages/subPage/invoicePage/invoiceList',
      })
    } else if (service.type === 'departure') {
      this.onShowModal()
    }
  },

  onShowModal() {
    this.setData({ showModal: true });
  },
  
  onConfirm() {
    console.log('确认操作');
    this.setData({ showModal: false });
    this.setData({ showModal2: false });
  },

  onCancel() {
    console.log('取消操作');
    this.setData({ showModal: false });
    this.setData({ showModal2: false });
  }

})