const cron = require("node-cron");
const model = require("../models/blog");

const startPublishScheduler = () => {

    cron.schedule("* * * * *", async () => {

        try {
            const result = await model.publishScheduledBlogs();

            if (result.modifiedCount > 0) {
                console.log(
                    `${result.modifiedCount} blogs published`
                );
            }

        } catch (error) {
            console.log("Scheduler error:", error.message);
        }

    });

    console.log("Blog publish scheduler started");
};

module.exports = startPublishScheduler;