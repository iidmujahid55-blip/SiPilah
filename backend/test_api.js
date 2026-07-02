const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

const makeRequest = (method, endpoint, data = null, headers = {}) => {
    return new Promise((resolve, reject) => {
        const url = `${BASE_URL}${endpoint}`;

        // Parse URL manually to avoid URL dependency compatibility
        const u = new URL(url);
        const bodyString = data ? (typeof data === 'string' ? data : JSON.stringify(data)) : null;

        const options = {
            hostname: u.hostname,
            port: u.port,
            path: u.pathname + u.search,
            method: method,
            headers: {
                ...headers
            }
        };

        if (bodyString && !options.headers['Content-Type']) {
            options.headers['Content-Type'] = 'application/json';
        }

        if (bodyString) {
            options.headers['Content-Length'] = Buffer.byteLength(bodyString);
        }

        const req = http.request(options, (res) => {
            let rawData = '';
            res.on('data', (chunk) => { rawData += chunk; });
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(rawData);
                    resolve({ statusCode: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, body: rawData });
                }
            });
        });

        req.on('error', (err) => {
            reject(err);
        });

        if (bodyString) {
            req.write(bodyString);
        }

        req.end();
    });
};

const runTests = async () => {
    console.log('--- STARTING BACKEND INTEGRATION TESTS ---');
    let token = '';

    try {
        // 1. Auth Register Test
        const email = `test.budi.${Date.now()}@sipilah.id`;
        const regRes = await makeRequest('POST', '/auth/register', {
            name: 'Budi Test',
            email: email,
            password: 'Password123'
        });

        if (regRes.statusCode === 201 || regRes.statusCode === 200) {
            console.log('✔ Auth Register: PASSED');
            token = regRes.body.data.token;
        } else {
            console.error('❌ Auth Register: FAILED', regRes);
            process.exit(1);
        }

        const authHeaders = { Authorization: `Bearer ${token}` };

        // 2. Auth Login Test
        const loginRes = await makeRequest('POST', '/auth/login', {
            email: email,
            password: 'Password123'
        });
        if (loginRes.statusCode === 200) {
            console.log('✔ Auth Login: PASSED');
        } else {
            console.error('❌ Auth Login: FAILED', loginRes);
            process.exit(1);
        }

        // 3. User Stats Profile Test
        const profileRes = await makeRequest('GET', '/users/me', null, authHeaders);
        if (profileRes.statusCode === 200 && profileRes.body.data.name === 'Budi Test') {
            console.log('✔ GET User Profile: PASSED');
        } else {
            console.error('❌ GET User Profile: FAILED', profileRes);
            process.exit(1);
        }

        // 4. User Stats Test
        const statsRes = await makeRequest('GET', '/users/me/stats', null, authHeaders);
        if (statsRes.statusCode === 200 && statsRes.body.data.total_items === 0) {
            console.log('✔ GET User Stats: PASSED');
        } else {
            console.error('❌ GET User Stats: FAILED', statsRes);
            process.exit(1);
        }

        // 5. Scan Simulated Upload Test
        // Instead of heavy multipart file, our processClassification classifies based on filename keywords.
        // Multer expects a file. However, we can simulate an item classification.
        // Let's create a boundary multipart body manually for our request.
        const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
        const filePath = 'aqua_botol_plastik.jpg';
        const content = `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="${filePath}"\r\nContent-Type: image/jpeg\r\n\r\ndummycontent\r\n--${boundary}--`;

        const scanRes = await makeRequest('POST', '/scan', content, {
            ...authHeaders,
            'Content-Type': `multipart/form-data; boundary=${boundary}`
        });

        if (scanRes.statusCode === 200 && scanRes.body.data.category === 'Recyclable') {
            console.log('✔ Scan Waste Item (Recyclable preset): PASSED');
        } else {
            console.error('❌ Scan Waste Item: FAILED', scanRes);
            process.exit(1);
        }

        // 6. Scan History Test
        const historyRes = await makeRequest('GET', '/scan/history', null, authHeaders);
        if (historyRes.statusCode === 200 && historyRes.body.data.length >= 1) {
            console.log('✔ Scan History: PASSED');
        } else {
            console.error('❌ Scan History: FAILED', historyRes);
            process.exit(1);
        }

        // 7. Rewards list
        const rewardsRes = await makeRequest('GET', '/rewards', null, authHeaders);
        if (rewardsRes.statusCode === 200 && rewardsRes.body.data.length > 0) {
            console.log('✔ GET Rewards: PASSED');
        } else {
            console.error('❌ GET Rewards: FAILED', rewardsRes);
            process.exit(1);
        }

        // 8. Redeem Reward Test
        // OVO Voucher has id 1, points required 500. Currently user only has 15 points (from scan botol).
        // Let's test checking point deduction constraint validation (should fail with 400).
        const redeemRes = await makeRequest('POST', '/rewards/1/redeem', null, authHeaders);
        if (redeemRes.statusCode === 400 && redeemRes.body.message.includes('Insufficient')) {
            console.log('✔ Point Deduction validation check: PASSED');
        } else {
            console.error('❌ Point Deduction check: FAILED', redeemRes);
            process.exit(1);
        }

        // 9. Badges list
        const badgesRes = await makeRequest('GET', '/rewards/badges', null, authHeaders);
        if (badgesRes.statusCode === 200) {
            const firstSortBadge = badgesRes.body.data.find(b => b.name === 'First Sort');
            if (firstSortBadge && firstSortBadge.earned === true) {
                console.log('✔ GET Awards and auto-badge unlock: PASSED');
            } else {
                console.error('❌ GET Awards: First Sort badge not unlocked', badgesRes.body);
                process.exit(1);
            }
        } else {
            console.error('❌ GET Awards: FAILED', badgesRes);
            process.exit(1);
        }

        // 10. Schedule Test
        const schedRes = await makeRequest('GET', '/schedule', null, authHeaders);
        if (schedRes.statusCode === 200 && schedRes.body.data.length > 0) {
            console.log('✔ GET Schedule list: PASSED');
        } else {
            console.error('❌ GET Schedule list: FAILED', schedRes);
            process.exit(1);
        }

        // 11. Facilities nearby test
        const facRes = await makeRequest('GET', '/facilities?lat=-7.7956&lng=110.3695&category=All', null, authHeaders);
        if (facRes.statusCode === 200 && facRes.body.data.length > 0) {
            console.log('✔ GET Facilities nearby location: PASSED');
        } else {
            console.error('❌ GET Facilities nearby: FAILED', facRes);
            process.exit(1);
        }

        // 12. Education Articles search test
        const eduRes = await makeRequest('GET', '/education/articles?search=kompos', null, authHeaders);
        if (eduRes.statusCode === 200 && eduRes.body.data.length > 0) {
            console.log('✔ GET Education Articles Search: PASSED');
        } else {
            console.error('❌ GET Education search: FAILED', eduRes);
            process.exit(1);
        }

        // 13. Settings retrieval
        const getSettingsRes = await makeRequest('GET', '/settings', null, authHeaders);
        if (getSettingsRes.statusCode === 200 && getSettingsRes.body.data.notifications === true) {
            console.log('✔ GET User Settings: PASSED');
        } else {
            console.error('❌ GET User Settings: FAILED', getSettingsRes);
            process.exit(1);
        }

        // 14. Settings update
        const putSettingsRes = await makeRequest('PUT', '/settings', {
            notifications: false,
            dark_mode: true
        }, authHeaders);
        if (putSettingsRes.statusCode === 200 && putSettingsRes.body.data.dark_mode === true) {
            console.log('✔ PUT User Settings: PASSED');
        } else {
            console.error('❌ PUT User Settings: FAILED', putSettingsRes);
            process.exit(1);
        }

        console.log('========================================');
        console.log('★ ALL BACKEND INTEGRATION TESTS PASSED ★');
        console.log('========================================');
        process.exit(0);

    } catch (e) {
        console.error('❌ System Error running test script:', e);
        process.exit(1);
    }
};

runTests();
