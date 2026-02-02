// Component/toast/toast.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    /// 1: 数据下发中 2： 设置成功
    status: {
      type: Number,
      value: 1
    },

    values: {
      type: Object,
      value: {
        icon: '/images/ic_loading.png',
        title: '数据下发中'
      }
    },
    timer: {
      type: Object,
      value: null
    }
  },

  observers: {
    'status'(val) {
      // console.log('来了')
      this.initData()
    },
    'show'(val) {
      // console.log('来了')
      var self = this
      if (this.properties.timer != null) {
        // 必须清除定时器
        clearTimeout(this.properties.timer)
      }
      if (this.properties.show === true) {
        /// 3秒后自动消失
       this.properties.timer = setTimeout(() => {
          self.setData({
            show: false
          })
        }, 3000)
      }
    },
  },
  /**
   * 组件的初始数据
   */
  data: {
    animation: true
  },

  /**
   * 组件的方法列表
   */
  methods: {
    initData() {
      // console.log(this.properties.type)
      var values =  {
        title:'',
        icon:''
      }
  
        
      if (this.properties.status === 1 ) {
        values.icon = '/images/ic_loading.png'
        values.title = '数据下发中'
      } else if (this.properties.status === 2) {
        values.icon = '/images/ic_success.png'
        values.title = '设置成功'
      } else {
        values.icon = '/images/ic_failure.png'
        values.title = '设置失败'
      }
      this.setData ({
        values: values,
        animation: this.properties.status === 1
      })
    },
    hidePopup() {
      this.triggerEvent('close')
    },
    
    preventTap() {

    }
  }
})