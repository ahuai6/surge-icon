# surge-icon
icon by App Store

使用：https://raw.githubusercontent.com/ahuai6/surge-icon/refs/heads/main/icon.json

## IPDianCOM 出口体检

在 Surge 的「模块」页从 URL 安装 [IPDianCOM.sgmodule](https://raw.githubusercontent.com/ahuai6/surge-icon/main/module/IPDianCOM/IPDianCOM.sgmodule)。启用后，在策略选择界面的信息面板（iOS）或 Panels 菜单（Mac）刷新「IPDianCOM 出口体检」。打开面板时，超过五分钟的结果可按 Surge 的面板更新机制自动刷新。

面板先向 `ip-probe.ahuai.cc.cd` 获取本次请求的公网 IP，再由 `ip.ahuai.cc.cd` 返回体检报告。它显示这个请求在当前规则下的出口地址族、定位、ASN、类型及纯净度。要检测指定代理，在你自己的规则中把探测域名交给该代理，然后刷新。模块只定义脚本与面板，无需 MITM，也无需填写 API 密钥。
