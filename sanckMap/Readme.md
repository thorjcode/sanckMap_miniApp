# 项目名：小吃地图
## 小程序  `地图案例`  开发教学项目
#
### 导入项目 配置项目过程

1. 打开微信开发者工具，导入项目；

2. 填写自己的APPID；

3. 开通云开发环境（请参考官方文档），上传 `cloud` 文件夹下所有的云函数，上传时选择 `上传并部署：云端安装依赖`；


4. 修改 `app.js` 大约在第11行的代码，如下：

```javascript
    wx.cloud.init({
        env: '(填写你自己云环境的ID)',
        traceUser: true,
    })
```

5. 点击`云开发`——>`更多`——>`内容管理`：开通内容管理，导入cms模型；
- 5-1. 修改以下数据表权限；

```
    Collections   //收藏表,数据权限：所有用户可读，仅创建者可读写
    FixedStore    //定点商店表，数据权限：自定义安全规则：所有用户可读,可写（都为true）
    NoticeInfo    //通知信息表,数据权限：所有用户可读，仅创建者可读写
    UserList      //用户表，数据权限：自定义安全规则：所有用户可读，可写（都为true）
    goodsList     //商品表,数据权限：所有用户可读，仅创建者可读写
    sponsor       //赞助信息表,数据权限：所有用户可读，仅创建者可读写
```

6. 先在我的页面登录，然后去数据库手动把 `UserList`表里把admin修改为true,把 `level`字段修改为：2 (代表超级管理员，具有添加普通管理员的权限)、1 (代表普通管理员)、0（代表普通用户）；



- 6-1 修改权限之后就可以连续点击头像5次进入后台系统管理小程序了;

7. 在FixedStore和UserList表里都创建`地理位置`索引：_location（索引名），非唯一（索引属性），location（索引字段）

8. `注意`：如果需要在开发工具里用多账号调试，需要去  `moveStore.js`  、  `fixedStore.js`里修改marker点击事件方法为：`工具调试`，（moveStore.js大概在386行，fixedStore.js大概在198行）

8. 编译运行。
#
#### 扫码体验小程序， 源码地址，提供问题解答，包运行
<img src="https://636c-cloud1-4g5312z87c697bf0-1305119510.tcb.qcloud.la/iconImg/program_qrcode.jpg" style=" width: 224px;height: 224px;">
<img src="https://636c-cloud1-3gklfre2aef67472-1307704234.tcb.qcloud.la/myImg/qrcode224.jpg">







