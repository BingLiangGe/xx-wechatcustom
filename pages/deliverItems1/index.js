// Component/cardPopup/cardPopup.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },

    /// 1: 检测中 2：成功 3：失败
    status: {
      type: Number,
      value: 1
    },

    type: {
      type: String,
      value: 'nfc'
    },

    values: {
      type: Object,
      value: {
        title: 'NFC正在检测中',
        icon: '/images/ic_nfc_induction.png',
        showSubtitle: true,
        subtitle: '请将卡片贴近手机的NFC区域',
        statusIcon: '/images/ic_success.png'
      }
    }

  },

  /**
   * 组件的初始数据
   */
  data: {
    title: 'NFC正在检测中',
    icon: '/images/ic_nfc_induction.png',
    showSubtitle: true,
    subtitle: '请将卡片贴近手机的NFC区域',
    statusIcon: '/images/ic_success.png'
  },

  observers: {
    'status'(val) {
      // console.log('来了')
      this.initData()
    },
    'type'(val) {
      // console.log('来了22')
      this.initData()
    }
  },
  /**
   * 组件的方法列表
   */
  methods: {
    initData() {
      console.log(this.properties.type)
      var values =  {
        title:'',
        icon:'',
        showSubtitle: false,
        subtitle: '',
        statusIcon: ''
      }
      if (this.properties.type === 'nfc') {
        values.icon = '/images/ic_nfc_induction.png'
        if (this.properties.status === 1 ) {
          values.title = 'NFC正在检测中'
          values.showSubtitle = true
          values.subtitle = '请将卡片贴近手机的NFC区域'
        } else if (this.properties.status === 2) {
          values.title = '绑定卡片成功'
          values.statusIcon = '/images/ic_success.png'
        } else {
          values.title = '绑定卡片失败'
          values.statusIcon = '/images/ic_failure.png'
        }
      } else if (this.properties.type === 'ble') {
        values.icon = '/images/ic_ble_2.png'
        if (this.properties.status === 1 ) {
          values.title = '门锁正在检测中'
          values.showSubtitle = true
          values.subtitle = '请刷一次卡'
        } else if (this.properties.status === 2) {
          values.title = '绑定卡片成功'
          values.statusIcon = '/images/ic_success.png'
        } else {
          values.title = '绑定卡片失败'
          values.statusIcon = '/images/ic_failure.png'
        }
      }
      this.setData ({
        values: values
      })
    },
    hidePopup() {
      this.triggerEvent('close')
    },
    
    preventTap() {}
  }
})