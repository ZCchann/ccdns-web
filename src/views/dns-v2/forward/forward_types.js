export const forward_type = [
    {
        value: "all",
        label: "all -- 匹配所有域名",
    },
    {
        value: "exact",
        label: "exact -- 精确匹配",
    },
    {
        value: "suffix",
        label: "suffix -- 后缀匹配(含根域名)"
    },
    {
        value: "wildcard",
        label: "wildcard -- 通配符(不含根域名)"
    },
    {
        value: "regex",
        label: "regex -- 正则表达式"
    }
]

export const forward_group = [
    {
        value: "default",
        label: "default -- 默认出口",
    },
    {
        value: "gfw",
        label: "gfw -- 翻墙出口",
    },
    {
        value: "custom",
        label: "custom -- 自定义DNS上游",
    }
]

export const upsteram_type = [
    {
        value: "round_robin",
        label: "round_robin -- 轮询"
    },
    {
        value: "rtt",
        label: "rtt -- Round-Trip Time"
    },
    {
        value: "race",
        label: "race -- 竞速"
    }
]