// Component/datetimePicker/datetimePicker.js
Component({

  options: {
    multipleSlots: true
  },
  properties: {
    defaultValue: {
      type: String,
      value: ''
    }
  },
  data: {
    dateTimeArray: [],
    dateTimeIndex: [5, 0, 0, 0, 0]
  },
  lifetimes: {
    ready() {
      this.initDateTimeData()
      this.initDefaultTime()
    }
  },
  methods: {
    initDateTimeData() {
      // const years = Array.from({length: 11}, (_, i) => new Date().getFullYear() - 5 + i + '')
      // const months = Array.from({length: 12}, (_, i) => (i + 1).toString().padStart(2, '0'))
      // const hours = Array.from({length: 24}, (_, i) => i.toString().padStart(2, '0'))
      // const minutes = Array.from({length: 60}, (_, i) => i.toString().padStart(2, '0'))
      const years = Array.from({length: 11}, (_, i) => `${new Date().getFullYear() - 5 + i}年`)
      const months = Array.from({length: 12}, (_, i) => `${(i + 1).toString().padStart(2, '0')}月`)
      const hours = Array.from({length: 24}, (_, i) => `${i.toString().padStart(2, '0')}时`)
      const minutes = Array.from({length: 60}, (_, i) => `${i.toString().padStart(2, '0')}分`)


      this.setData({
        dateTimeArray: [
          years,
          months,
          this.calculateDays(2023, 1),
          hours,
          minutes
        ]
      })
    },

    calculateDays(year, month) {
      const monthNum = parseInt(month)
      const dayCount = new Date(year, monthNum, 0).getDate()
      return Array.from({length: dayCount}, (_, i) => `${(i + 1).toString().padStart(2, '0')}日`)
    },

    initDefaultTime() {
      const date = this.properties.defaultValue ? new Date(this.properties.defaultValue) : new Date()
      const year = date.getFullYear().toString()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const hour = date.getHours().toString().padStart(2, '0')
      const minute = date.getMinutes().toString().padStart(2, '0')

      const yearIndex = this.data.dateTimeArray[0].indexOf(year)
      const monthIndex = this.data.dateTimeArray[1].indexOf(month)
      const dayIndex = this.data.dateTimeArray[2].indexOf(day)
      const hourIndex = this.data.dateTimeArray[3].indexOf(hour)
      const minuteIndex = this.data.dateTimeArray[4].indexOf(minute)

      this.setData({
        dateTimeIndex: [
          yearIndex > -1 ? yearIndex : 5,
          monthIndex > -1 ? monthIndex : date.getMonth(),
          dayIndex > -1 ? dayIndex : date.getDate() - 1,
          hourIndex > -1 ? hourIndex : date.getHours(),
          minuteIndex > -1 ? minuteIndex : date.getMinutes()
        ]
      })
    },

    bindDateTimeChange(e) {
      console.log(e.detail.value)
      const [yIdx, mIdx, dIdx, hIdx, minIdx] = e.detail.value
      const year = parseInt(this.data.dateTimeArray[0][yIdx])
      const month = parseInt(this.data.dateTimeArray[1][mIdx])
      
      const newDays = this.calculateDays(year, month)
      const newArray = [...this.data.dateTimeArray]
      newArray[2] = newDays
      
      this.setData({
        dateTimeArray: newArray,
        dateTimeIndex: [yIdx, mIdx, Math.min(dIdx, newDays.length-1), hIdx, minIdx]
      })
      
      this.triggerEvent('change', { value: this.getDateTime() })
    },

    getDateTime() {
      const [years, months, days, hours, minutes] = this.data.dateTimeArray
      const [yIdx, mIdx, dIdx, hIdx, minIdx] = this.data.dateTimeIndex
      const formatted = `${years[yIdx]}${months[mIdx]}${days[dIdx]} ${hours[hIdx]}${minutes[minIdx]}`
      return this.convertFormatted(formatted)
    },
    
    convertFormatted(formatted) {
      console.log(formatted)
      const match = formatted.match(/(\d{4})年(\d{2})月(\d{2})日 (\d{2})时(\d{2})分/)
      console.log(match)
      const formatted1 = `${match[1]}-${match[2]}-${match[3]} ${match[4]}:${match[5]}`
      const timestamp = new Date(
        parseInt(match[1]),
        parseInt(match[2]) - 1,
        parseInt(match[3]),
        parseInt(match[4]),
        parseInt(match[5])
      ).getTime()
      return {
        formatted: formatted,
        formatted1: formatted1,
        timestamp: timestamp
      }
    }

  }
})