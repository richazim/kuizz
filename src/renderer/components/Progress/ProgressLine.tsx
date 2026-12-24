import * as React from 'react'
import { Progress } from 'radix-ui'
import './progress_line.css'

const ProgressLine = ({ progress }: { progress: number }) => {
  React.useEffect(() => {
    // const timer = setTimeout(() => setProgress(40), 500);
    // return () => clearTimeout(timer);
  }, [])

  return (
    <Progress.Root
      className="ProgressRoot"
      style={{
        width: '100%',
      }}
      value={progress}
    >
      <Progress.Indicator
        className="ProgressIndicator"
        color="white"
        style={{ transform: `translateX(-${100 - progress}%)` }}
      />
    </Progress.Root>
  )
}

export default ProgressLine
