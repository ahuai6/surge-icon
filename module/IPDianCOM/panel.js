(function () {
  'use strict';

  var title = 'IPDianCOM 出口体检';
  var probeUrl = 'https://ip-probe.ahuai.cc.cd/api/client-ip';
  var reportUrl = 'https://ip.ahuai.cc.cd/api/inspect';
  var resolved = false;

  function finish(content, icon, color) {
    if (resolved) return;
    resolved = true;
    $done({ title: title, content: content, icon: icon, 'icon-color': color });
  }

  function text(value) {
    return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  }

  function getJson(url, timeout, callback) {
    var settled = false;
    function complete(error, data) {
      if (settled) return;
      settled = true;
      callback(error, data);
    }
    try {
      $httpClient.get({ url: url, timeout: timeout, headers: { Accept: 'application/json' } },
        function (error, response, body) {
          if (error || !response) return complete('连接失败或超时');
          if (response.status === 429) return complete('请求较频繁，稍后刷新');
          if (response.status < 200 || response.status >= 300) return complete('服务暂不可用（HTTP ' + response.status + '）');
          var payload;
          try {
            payload = JSON.parse(body);
          } catch (_) {
            return complete('服务返回的数据无法读取');
          }
          if (!payload || typeof payload !== 'object') return complete('服务返回了空结果');
          complete(null, payload);
        });
    } catch (_) {
      complete('请求无法启动');
    }
  }

  function distinct(values) {
    return values.map(text).filter(function (value, index, all) {
      return value && all.indexOf(value) === index;
    }).join(' · ');
  }

  function render(ip, report) {
    var network = report.network || {};
    var geo = report.geo || {};
    var risk = report.risk || {};
    var intelligence = risk.intelligence || {};
    var coverage = risk.coverage || {};
    var score = risk.purityScore;
    var location = distinct([geo.country || geo.countryCode, geo.city || geo.region]);
    var owner = distinct([network.asn, network.org || network.isp]);
    var reference = intelligence.scoreMode === 'partial';
    var hasScore = typeof score === 'number' && isFinite(score) && score >= 0 && score <= 100;
    var scoreLine = '风险数据未返回';
    if (hasScore) {
      scoreLine = (reference ? '参考纯净度 ' : '纯净度 ') + score + ' / 100';
      if (typeof risk.modelVersion === 'number') scoreLine += ' · v' + risk.modelVersion;
    } else if (intelligence.scoreMode === 'service') {
      scoreLine = '已识别公共服务用途';
    }

    var lines = ['出口 ' + ip];
    if (location) lines.push('定位 ' + location);
    if (owner) lines.push(owner);
    if (text(risk.ipCategoryLabel)) lines.push('类型 ' + text(risk.ipCategoryLabel));
    lines.push(scoreLine);
    if (reference && typeof coverage.checked === 'number' && typeof coverage.enabled === 'number') {
      lines.push('风控来源 ' + coverage.checked + '/' + coverage.enabled + ' · 部分证据');
    }

    var color = risk.level === 'high' ? '#D94A51' : risk.level === 'medium' ? '#C47C21' :
      hasScore && !reference ? '#25856C' : '#3073C9';
    finish(lines.join('\n'), 'network', color);
  }

  getJson(probeUrl, 6, function (error, response) {
    var ip = response && text(response.ip);
    var plausible = ip && (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip) ||
      (ip.length < 46 && ip.indexOf(':') >= 0 && /^[a-f0-9:.]+$/i.test(ip)));
    if (error || !plausible) {
      finish('出口探测失败\n' + (error || '服务未返回公网地址'), 'exclamationmark.circle', '#C47C21');
      return;
    }
    getJson(reportUrl + '?ip=' + encodeURIComponent(ip), 15, function (reportError, report) {
      if (reportError || !report || text(report.ip).toLowerCase() !== ip.toLowerCase() || !report.risk) {
        finish('出口 ' + ip + '\n体检报告暂不可用\n' + (reportError || '报告与本次出口不匹配'),
          'exclamationmark.circle', '#C47C21');
        return;
      }
      render(ip, report);
    });
  });
})();
