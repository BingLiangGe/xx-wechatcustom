// pages/morePage/morePage.js

var Net = require('../../utils/config/network');
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isLogin: false,
    items: [
      {
        icon: '/images/ic_more_companion.png',
        name: '同住人列表',
        type: 'companion'
      },
      {
        icon: '/images/ic_mine_order_list.png',
        name: '服务工单列表',
        type: 'service'
      },
     
      {
        icon: '/images/ic_more_q_a.png',
        name: '常见问题',
        type: 'qa'
      }
    ],
    showModal: false,
  },

  // {
  //   icon: '/images/ic_more_nfc.png',
  //   name: '需要换房',
  //   type: 'replace'
  // },
  // {
  //   icon: '/images/ic_more_continue.png',
  //   name: '预约续住',
  //   type: 'continue'
  // },
  // {
  //   icon: '/images/ic_more_cleaning.png',
  //   name: '预约清洁',
  //   type: 'cleaning'
  // },
  // {
  //   icon: '/images/ic_more_checkout.png',
  //   name: '预约退房',
  //   type: 'checkout'
  // },
  // {
  //   icon: '/images/ic_more_invoice.png',
  //   name: '开发票',
  //   type: 'invoice'
  // },
  // {
  //   icon: '/images/ic_more_departure.png',
  //   name: '确认离店',
  //   type: 'departure'
  // },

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

  onSelectedItem: function (e) {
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
    const item = e.currentTarget.dataset.item
    if (item.type === 'replace') {
      wx.navigateTo({
        url: '/pages/subPage/replacePage/replacePage',
      })
    } else if (item.type === 'continue') {
      wx.navigateTo({
        url: '/pages/subPage/continuePage/continuePage',
      })
    } else if (item.type === 'cleaning') {
      wx.navigateTo({
        url: '/pages/subPage/cleaningPage/cleaningPage',
      })
    } else if (item.type === 'checkout') {
      wx.navigateTo({
        url: '/pages/subPage/checkoutPage/checkoutPage',
      })
    } else if (item.type === 'invoice') {
      wx.navigateTo({
        url: '/pages/subPage/invoicePage/invoicePage',
      })
    } else if (item.type === 'departure') {
      this.onShowModal()
    } else if (item.type === 'companion') {
      wx.navigateTo({
        url: '/pages/subPage/companionPage/companionPage',
      })
      
    }  else if (item.type === 'service') {
      wx.navigateTo({
        url: '/pages/subPage/workOrder/workOrder',
      })
      
    }else if (item.type === 'qa') {
      wx.navigateTo({
        url: '/pages/subPage/qaPage/qaPage',
      })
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