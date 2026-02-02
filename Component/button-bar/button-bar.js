// Component/button-bar/button-bar.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {

    imgSrc: {
      type: String,
      value: ''
    },
    title: {
      type: String,
      value: 'button'
    },
    font: {
      type: Number,
      value: 15 
    },

    showRight: {
      type: String,
      value: 'true'
    },


    contentLeft: {
      type: Number,
      value: 16
    },
    titleLeft: {
      type: Number,
      value: 10 
    },

    rightImgSrc: {
      type: String,
      value: '/images/ic_right.png'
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
    handleBack() {
      this.triggerEvent('clickTap')
    },
  }
})