const axios = require("axios");

module.exports = {
     forward: async (req, res) => {
          try {
               const url = process.env.SCHEDULE_SERVICE + req.url;
               const response = await axios({
                    method: req.method,
                    url,
                    data: req.body,
                    headers: {
                         Authorization: req.headers.authorization,
                    },
               });
               res.json(response.data);
          } catch (err) {
               res.status(err.response?.status || 500).json({
                    error: err.response?.data || err.message,
               });
          }
     },
};
