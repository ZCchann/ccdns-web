export const dns_types = [
    {
        value: "A",
        label: "A -- 将域名指向一个IPV4地址",
    },
    {
        value: "AAAA",
        label: "AAAA -- 将域名指向一个IPV6地址",
    },
    {
        value: "MX",
        label: "MX -- 将域名指向一个邮件服务器",
    },
    {
        value: "NS",
        label: "NS -- 指定该域名使用某个DNS服务器解析",
    },
    {
        value: "TXT",
        label: "TXT -- 存储域名的文本信息",
    },
    {
        value: "PTR",
        label:"PTR -- 反向记录",
    },
    {
        value: "CNAME",
        label:"CNAME -- 别名记录",
    }
]
