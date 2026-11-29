# ccdns-web 一个DNS解析器的网页端

一个分布式DNS架构

本项目运行需要3个组件，本项目为DNS网页端，解析器和控制器请点击下列跳转

[ccdns解析器](https://github.com/ZCchann/ccdns)

[ccdns控制器](https://github.com/ZCchann/ccdns-control)

## CCDNS是什么

这是源自一个被bind9的转发折腾到崩溃的菜狗运维用时1年多无数版迭代做出来的一个高性能内网DNS

采用控制器解析器分离架构，目前在内网不严谨测试中测试过每秒8.2万QPS

在做这个项目之前使用过很多产品，从bind9到mosdns。没有一个能很好的处理国内外域名分流以及企业内网域名管理

在试用完阿里融合DNS拿到报价单的那一刻，这个项目的雏形就产生了

阿里融合DNS非常好，但是自己写更有性价比

## 编译方式

```
#本地运行build.sh直接进行docker编译
chmod +x build.sh
./build.sh
```

