
/**
 * 扫描超时通知
 */
const scanOutTimerNotifiction = 'scanOutTimerNotifiction';
/**
 * 连接成功通知
 */
const connectSuccNotifiction = 'connectSuccNotifiction';
/**
 * 断开连接
 */
const disconnectNotifiction = 'disconnectNotifiction';
/**
 * 订阅成功
 */
const notifySuccNotifiction = 'notifySuccNotifiction';

/**
 * 指令执行回调
 */
const cmdResultNotifiction = 'cmdResultNotifiction';

// const commandType = {
//   CBWriteShakeHandsType: 1,
//   CBWriteGetLockInfoType: 2,
//   CBWriteGetLockTimeType: 3,
//   CBWriteSetLockTimeType: 4,
//   CBWriteGetMacAddressType: 5,
//   CBWriteOpenDoorType: 6,
//   CBWriteCloseDoorType: 7,
//   CBWriteNormaOpenType: 8,
//   CBWriteNormaCloseType: 9,
//   CBWriteRestarDeviceType: 10,
//   CBWriteRestoreDeviceType: 11
// }


module.exports = {
  scanOutTimerNotifiction: scanOutTimerNotifiction,
  connectSuccNotifiction:   connectSuccNotifiction,
  disconnectNotifiction: disconnectNotifiction,
  notifySuccNotifiction:   notifySuccNotifiction,
  cmdResultNotifiction: cmdResultNotifiction,
  // commandType: commandType,
}