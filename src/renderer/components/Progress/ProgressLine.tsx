import * as React from "react";
import { Progress } from "radix-ui";
import "./progress_line.css";

const ProgressLine = ({progress}: {progress: number}) => {

	React.useEffect(() => {
		// const timer = setTimeout(() => setProgress(66), 500);
		// return () => clearTimeout(timer);
	}, []);

	return (
		<Progress.Root className="ProgressRoot" value={progress}
      style={{
        width: '100%'
      }}
    >
			<Progress.Indicator
				className="ProgressIndicator"
				style={{ transform: `translateX(-${100 - progress}%)` }}
        color="white"
			/>
		</Progress.Root>
	);
};

export default ProgressLine;
