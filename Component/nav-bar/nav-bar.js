// Component/nav-bar/nav-bar.js
Component({
  properties: {
    title: {
      type: String,
      value: 'WeiChat'
    },
    showBack: {
      type: Boolean,
      value: true
    },
    background: {
      type: String,
      value: 'rgba(0,0,0,0)' // 默认透明背景
    },
    color: {
      type: String,
      value: '#4D4F55' // 默认白色文字
    }
  },

  data: {
    statusBarHeight: 20,
    navBarHeight: 44
  },

  lifetimes: {
    attached() {
      const systemInfo = wx.getSystemInfoSync()
      console.log(systemInfo)
      this.setData({
        statusBarHeight: systemInfo.statusBarHeight,
        navBarHeight: systemInfo.platform === 'ios' ? 44 : 48
      })
    }
  },

  methods: {
    handleBack() {
      this.triggerEvent('back')
      wx.navigateBack()
    },
    
    // 动态修改标题方法
    setTitle(newTitle) {
      this.setData({ title: newTitle })
    }
  }
})