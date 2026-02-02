// pages/subPage/hotelIndo/hotelInfo.js

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    store: null,
    bars: [
      {
        title: '酒店介绍',
        index: 0,
      },
      {
        title: '入住须知',
        index: 1,
      },
      {
        title: '智能化支持',
        index: 2,
      }
    ],
    contents: [
      {
        content: '亚朵酒店是中国知名的中高端连锁酒店品牌，成立于2013年，以“人文、温暖、有趣”为核心理念，主打差异化体验。\n亚朵以 “阅读” 和 “属地摄影” 为主题，每家酒店都设有 7×24 小时阅读会友书吧 “竹居”，提供免费借阅和异地还书服务，大堂也有书墙或书柜供客人随手取阅1。酒店内展示的属地摄影作品，能让顾客了解当地历史文化1。在服务方面，亚朵员工把顾客当朋友，每位员工有 300 元授权可即时解决顾客突发状况1。同时，亚朵还升级了 “安心工程”，使用一次性抹布清洁房间，并用红外线探测保证房间无偷窥摄像头，为顾客提供全方位安心服务1。此外，亚朵集团旗下拥有 萨和酒店等六大住宿品牌，以及亚朵星球等零售品牌，能满足不同消费者的需求',
        name: '酒店介绍'
      },
      {
        content: '1、入住时间2：通常为 14：00 后，如提前到店，可咨询前台能否提前办理入住，具体需根据酒店实际房态情况而定。\n 2、退房时间2：一般是 12：00 前，延迟退房可能需支付额外费用。亚朵会员根据会员等级不同，有相应的延迟退房权益，如金卡会员等可能可延迟至 14：00 甚至 18：00 退房，具体以酒店规定和会员权益为准。\n 3、证件要求3：办理入住时，需出示有效身份证件，如身份证、护照等，实行一人一证登记。\n 4、押金说明：入住时可能需支付一定数额的押金，具体金额以酒店前台告知为准6。押金通常在退房时，如无物品损坏、消费等情况，会全额退还。支付方式一般支持现金、银行卡、信用卡、移动支付等。\n 5、儿童及加床政策2：欢迎携带儿童入住，部分酒店可能对儿童使用现有床铺有相关规定，超过入住人数时，儿童使用现有床铺可能涉及额外费用，具体需详询酒店。通常所有房型不可加床、不提供婴儿床。\n 6、宠物政策2：一般情况下，亚朵酒店不允许携带宠物入住，以确保其他客人的住宿体验和酒店环境的卫生。',
        name: '入住须知'
      },
      {
        content: '亚朵酒店是中国知名的中高端连锁酒店品牌，成立于2013年，以“人文、温暖、有趣”为核心理念，主打差异化体验。亚朵以 “阅读” 和 “属地摄影” 为主题，每家酒店都设有 7×24 小时阅读会友书吧 “竹居”，提供免费借阅和异地还书服务，大堂也有书墙或书柜供客人随手取阅1。酒店内展示的属地摄影作品，能让顾客了解当地历史文化1。在服务方面，亚朵员工把顾客当朋友，每位员工有 300 元授权可即时解决顾客突发状况1。同时，亚朵还升级了 “安心工程”，使用一次性抹布清洁房间，并用红外线探测保证房间无偷窥摄像头，为顾客提供全方位安心服务1。此外，亚朵集团旗下拥有 萨和酒店等六大住宿品牌，以及亚朵星球等零售品牌，能满足不同消费者的需求3。',
        name: '智能化支持'
      },
    ],
    contentHeights: [], // 存储每个模块的累积高度
    selectedIndex: 0,
    selectedBar: null,
    toView: '',
    scrollTop: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    const width = app.getSafeWidth()
    var selectedStore = wx.getStorageSync('selectedStore')
    this.setData({
      store: selectedStore,
      screenWidth:  width,
      safeHeight: height
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    const query = wx.createSelectorQuery()
    this.data.contents.forEach((_, index) => {
      query.select(`#item${index}`).boundingClientRect()
    })
  
    query.exec(res => {
      let totalHeight = 0
      const heights = res.map(rect => {
        totalHeight += rect.height
        return totalHeight
      })
      this.setData({ contentHeights: heights })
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

  },
  
  selectedBar: function (e) {
    const bar = e.currentTarget.dataset.bar
    this.setData ({
      selectedIndex: bar.index,
      selectedBar: bar,
      toView: `item${bar.index}`
    })
  },

  // 滚动监听
  onScroll(e) {
    const scrollTop = e.detail.scrollTop
    const heights = this.data.contentHeights
  
    // 二分查找当前滚动位置对应的索引
    let low = 0, high = heights.length - 1
    while (low < high) {
      const mid = Math.floor((low + high) / 2)
      if (scrollTop >= heights[mid]) {
        low = mid + 1
      } else {
        high = mid
      }
    }
  
    if (low !== this.data.selectedIndex) {
      this.setData({ selectedIndex: Math.min(low, this.data.bars.length - 1) })
    }
  },

  /// 拨打电话
  onTel() {
    wx.makePhoneCall({
      phoneNumber: this.data.store.mobile //仅为示例，并非真实的电话号码
    })
  },

  /// 常见问题
  onOpenQa() {
    wx.navigateTo({
      url: '/pages/subPage/qaPage/qaPage',
    })
  }
})