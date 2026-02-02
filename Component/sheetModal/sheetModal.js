// Component/sheetModal/sheetModal.js
Component({
  options: {
    multipleSlots: true // 必须开启
  },
  /**
   * 组件的属性列表
   */
  properties: {
    show: Boolean,
    showCancel: {
      type: Boolean,
      value: true
    },
    confirmText: {
      type: String,
      value: '确定'
    },
    cancelText: {
      type: String,
      value: '取消'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },
  lifetimes: {
    attached() {
      const systemInfo = wx.getSystemInfoSync()
      // console.log(systemInfo)
      this.setData({
        width: systemInfo.windowWidth,
      })
    }
  },
  /**
   * 组件的方法列表
   */
  methods: {
    onConfirm() {
      this.triggerEvent('confirm');
      this.setData({ show: false });
    },

    onCancel() {
      this.triggerEvent('cancel');
      this.setData({ show: false });
    },

    onClose() {
      this.setData({ show: false });
      this.triggerEvent('close');
    },
  }
})