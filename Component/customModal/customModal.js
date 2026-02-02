// Component/customModal/customModal.js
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
      // if (this.data.maskClosable) {
      //   this.setData({ show: false });
      //   this.triggerEvent('close');
      // }
    },

    stopEvent() {}
  }
})